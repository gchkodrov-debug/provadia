// A PROVADIA Production.
import fs from 'node:fs';
import path from 'node:path';
import { performance } from 'node:perf_hooks';

export const DENSE_DIM = 256;
export const BM25_K1 = 1.5;
export const BM25_B = 0.75;
export const RRF_K = 60;

const DENSE_STOPWORDS = new Set([
  'the',
  'and',
  'for',
  'with',
  'from',
  'into',
  'that',
  'this',
  'are',
  'was',
  'were',
  'have',
  'has',
  'will',
  'https',
  'http',
  'docs',
  'google',
  'drive',
  'com',
  'edit',
  'view',
  'usp',
  'drivesdk',
]);

/**
 * Lexical + identifier-preserving tokenizer for Okapi BM25 and Dense JL projection.
 * Emits both compound identifiers (e.g. w-aet-01, file_195, #221) and constituent tokens.
 * @param {string} text
 * @returns {Array<string>}
 */
export function tokenizeText(text) {
  const cleaned = String(text || '')
    .toLowerCase()
    .replace(/\\#/g, '#')
    .replace(/https?:\/\/\S+/g, ' ');

  const rawTokens = cleaned.match(/#\d+|[a-z0-9]+(?:[-_][a-z0-9]+)+|[a-z0-9]+/g) || [];
  const out = [];

  for (const tok of rawTokens) {
    if (tok.startsWith('#')) {
      const digits = tok.slice(1);
      out.push(`#${digits}`);
      out.push(digits);
      out.push(`sw-${digits}`);
      continue;
    }
    if (tok.includes('-') || tok.includes('_')) {
      out.push(tok);
      const parts = tok.split(/[-_]+/);
      for (const p of parts) {
        if (p.length >= 1 && !DENSE_STOPWORDS.has(p)) {
          out.push(p);
        }
      }
      continue;
    }
    if (!DENSE_STOPWORDS.has(tok)) {
      out.push(tok);
    }
  }
  return out;
}

/**
 * Fast deterministic 64-bit SplitMix-style string mixer returning two 32-bit unsigned hashes.
 * Used for Signed Johnson-Lindenstrauss sparse random projection into R^256.
 */
function hashFeature64(str) {
  let h1 = 0x811C9DC5 >>> 0;
  let h2 = 0x9E3779B9 >>> 0;
  for (let i = 0; i < str.length; i += 1) {
    const c = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
    h2 = Math.imul(h2 ^ (c + i * 17), 0x85EBCA6B) >>> 0;
  }
  h1 ^= h1 >>> 16;
  h1 = Math.imul(h1, 0x7FEB352D) >>> 0;
  h1 ^= h1 >>> 15;

  h2 ^= h2 >>> 13;
  h2 = Math.imul(h2, 0xC2B2AE35) >>> 0;
  h2 ^= h2 >>> 16;
  return [h1 >>> 0, h2 >>> 0];
}

function accumulateJlFeature(vec, featureKey, weight) {
  // Sparse Johnson-Lindenstrauss 4-coordinate signed projection (+1/-1) into Float32Array(256)
  const [h1, h2] = hashFeature64(featureKey);
  const scaled = weight * 0.5; // 1 / sqrt(4) = 0.5

  const idx0 = h1 & 255;
  const sgn0 = (h1 & 0x100) !== 0 ? scaled : -scaled;
  vec[idx0] += sgn0;

  const idx1 = (h1 >>> 9) & 255;
  const sgn1 = (h1 & 0x20000) !== 0 ? scaled : -scaled;
  vec[idx1] += sgn1;

  const idx2 = h2 & 255;
  const sgn2 = (h2 & 0x100) !== 0 ? scaled : -scaled;
  vec[idx2] += sgn2;

  const idx3 = (h2 >>> 9) & 255;
  const sgn3 = (h2 & 0x20000) !== 0 ? scaled : -scaled;
  vec[idx3] += sgn3;
}

/**
 * 256-dimensional L2-normalized Float32 Dense Embedding Projector.
 * Combines word tokens, word bigrams, and character 3/4-grams via signed
 * Johnson-Lindenstrauss random projection into Float32Array(256).
 * @param {string} text
 * @param {Map<string, number>} [idfMap]
 * @returns {Float32Array}
 */
export function projectDenseEmbedding(text, idfMap = null) {
  const vec = new Float32Array(DENSE_DIM);
  const tokens = tokenizeText(text);
  if (tokens.length === 0) {
    return vec;
  }

  // Sublinear TF + optional corpus IDF weighting
  const tfCounts = new Map();
  for (const t of tokens) {
    tfCounts.set(t, (tfCounts.get(t) || 0) + 1);
  }

  for (const [tok, count] of tfCounts.entries()) {
    const sublinearTf = 1 + Math.log(count);
    const idf = idfMap ? (idfMap.get(tok) ?? 3.5) : 2.0;
    const tokWeight = sublinearTf * Math.max(0.35, idf);
    accumulateJlFeature(vec, `W:${tok}`, tokWeight * 1.8);

    // Character 3-grams and 4-grams for sub-word / morphological semantic density
    if (tok.length >= 3 && !tok.startsWith('#')) {
      const padded = `<${tok}>`;
      const charBaseWeight = tokWeight * 0.42;
      for (let i = 0; i <= padded.length - 3; i += 1) {
        accumulateJlFeature(vec, `C3:${padded.slice(i, i + 3)}`, charBaseWeight);
      }
      for (let i = 0; i <= padded.length - 4; i += 1) {
        accumulateJlFeature(vec, `C4:${padded.slice(i, i + 4)}`, charBaseWeight * 0.85);
      }
    }
  }

  // Local word bigrams (up to first 64 token transitions)
  const bigramLimit = Math.min(tokens.length - 1, 64);
  for (let i = 0; i < bigramLimit; i += 1) {
    accumulateJlFeature(vec, `BG:${tokens[i]}_${tokens[i + 1]}`, 1.4);
  }

  // Exact L2 normalization onto the 256-D unit hypersphere
  let sumSq = 0;
  for (let d = 0; d < DENSE_DIM; d += 1) {
    sumSq += vec[d] * vec[d];
  }
  if (sumSq > 0) {
    const invNorm = 1 / Math.sqrt(sumSq);
    for (let d = 0; d < DENSE_DIM; d += 1) {
      vec[d] *= invNorm;
    }
  }
  return vec;
}

/**
 * Exact cosine similarity between two Float32Array(256) vectors.
 * @param {Float32Array} vecA
 * @param {Float32Array} vecB
 * @returns {number}
 */
export function cosineSimilarity(vecA, vecB) {
  if (!(vecA instanceof Float32Array) || !(vecB instanceof Float32Array) || vecA.length !== vecB.length) {
    throw new TypeError('cosineSimilarity requires two equal-length Float32Array vectors');
  }
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < vecA.length; i += 1) {
    const a = vecA[i];
    const b = vecB[i];
    dot += a * b;
    normA += a * a;
    normB += b * b;
  }
  if (normA === 0 || normB === 0) {
    return 0;
  }
  return dot / Math.sqrt(normA * normB);
}

/**
 * Reciprocal Rank Fusion (RRF, Cormack et al. SIGIR 2009):
 * score(d) = sum_{r} 1 / (k + rank_r(d)), with k = 60 and 1-based ranks.
 * @param {Array<Array<{ docIdx: number, score: number }>>} rankedLists
 * @param {number} [k=60]
 */
export function reciprocalRankFusion(rankedLists, k = RRF_K) {
  const fused = new Map();

  for (let listIdx = 0; listIdx < rankedLists.length; listIdx += 1) {
    const list = rankedLists[listIdx];
    for (let i = 0; i < list.length; i += 1) {
      const rank = i + 1; // 1-based rank
      const { docIdx, score } = list[i];
      let entry = fused.get(docIdx);
      if (!entry) {
        entry = {
          docIdx,
          rrfScore: 0,
          ranks: {},
          scores: {},
        };
        fused.set(docIdx, entry);
      }
      entry.rrfScore += 1 / (k + rank);
      entry.ranks[listIdx] = rank;
      entry.scores[listIdx] = score;
    }
  }

  return Array.from(fused.values()).sort((a, b) => {
    if (b.rrfScore !== a.rrfScore) return b.rrfScore - a.rrfScore;
    const bmA = a.scores[0] || 0;
    const bmB = b.scores[0] || 0;
    if (bmB !== bmA) return bmB - bmA;
    return (b.scores[1] || 0) - (a.scores[1] || 0);
  });
}

export class HybridDenseBm25Rag {
  constructor({ k1 = BM25_K1, b = BM25_B, rrfK = RRF_K } = {}) {
    this.k1 = k1;
    this.b = b;
    this.rrfK = rrfK;

    this.documents = [];
    this.docById = new Map();
    this.docTokens = [];
    this.docLengths = null;
    this.avgDocLength = 0;
    this.invertedIndex = new Map();
    this.idfMap = new Map();
    this.denseMatrix = null;
    this._finalized = false;
  }

  get size() {
    return this.documents.length;
  }

  addDocument({ id, category, title, text, metadata = {} }) {
    const docId = String(id);
    if (this.docById.has(docId)) {
      return this.docById.get(docId);
    }
    const cleanTitle = String(title || docId).replace(/\\#/g, '#');
    const cleanBody = String(text || '').replace(/\\#/g, '#');
    // Title & ID tokens appear twice to model standard BM25F title field boost cleanly
    const combinedText = `${docId} ${cleanTitle} ${docId} ${cleanTitle} ${cleanBody}`;
    const tokens = tokenizeText(combinedText);

    const docIdx = this.documents.length;
    const doc = {
      docIdx,
      id: docId,
      category: String(category || 'GENERAL'),
      title: cleanTitle,
      snippet: cleanBody.slice(0, 320).replace(/\s+/g, ' ').trim(),
      metadata,
    };

    this.documents.push(doc);
    this.docById.set(docId, doc);
    this.docTokens.push(tokens);
    this._finalized = false;
    return doc;
  }

  finalize() {
    if (this._finalized) {
      return this;
    }
    const nDocs = this.documents.length;
    this.invertedIndex.clear();
    this.idfMap.clear();
    this.docLengths = new Uint32Array(nDocs);

    let totalLen = 0;
    for (let docIdx = 0; docIdx < nDocs; docIdx += 1) {
      const tokens = this.docTokens[docIdx];
      this.docLengths[docIdx] = tokens.length;
      totalLen += tokens.length;

      const tfMap = new Map();
      for (let i = 0; i < tokens.length; i += 1) {
        const t = tokens[i];
        tfMap.set(t, (tfMap.get(t) || 0) + 1);
      }

      for (const [term, tf] of tfMap.entries()) {
        let postings = this.invertedIndex.get(term);
        if (!postings) {
          postings = [];
          this.invertedIndex.set(term, postings);
        }
        postings.push({ docIdx, tf });
      }
    }

    this.avgDocLength = nDocs > 0 ? totalLen / nDocs : 1;

    // Exact Okapi BM25 IDF: ln(1 + (N - df + 0.5) / (df + 0.5))
    for (const [term, postings] of this.invertedIndex.entries()) {
      const df = postings.length;
      const idf = Math.log(1 + (nDocs - df + 0.5) / (df + 0.5));
      this.idfMap.set(term, idf);
    }

    // Build contiguous Float32Array(N * 256) L2-normalized JL dense matrix
    this.denseMatrix = new Float32Array(nDocs * DENSE_DIM);
    for (let docIdx = 0; docIdx < nDocs; docIdx += 1) {
      const doc = this.documents[docIdx];
      const textForDense = `${doc.id} ${doc.title} ${this.docTokens[docIdx].slice(0, 450).join(' ')}`;
      const emb = projectDenseEmbedding(textForDense, this.idfMap);
      this.denseMatrix.set(emb, docIdx * DENSE_DIM);
    }

    this._finalized = true;
    return this;
  }

  getDocumentEmbedding(docIdx) {
    this.finalize();
    const start = docIdx * DENSE_DIM;
    return this.denseMatrix.subarray(start, start + DENSE_DIM);
  }

  searchBm25(query, topK = 50) {
    this.finalize();
    const nDocs = this.documents.length;
    if (nDocs === 0) return [];

    const qTokens = Array.from(new Set(tokenizeText(query)));
    if (qTokens.length === 0) return [];

    const scores = new Float64Array(nDocs);
    const touched = [];

    const k1 = this.k1;
    const b = this.b;
    const avgdl = this.avgDocLength || 1;

    for (const term of qTokens) {
      const postings = this.invertedIndex.get(term);
      if (!postings) continue;
      const idf = this.idfMap.get(term) || 0;
      if (idf <= 0) continue;

      for (let i = 0; i < postings.length; i += 1) {
        const { docIdx, tf } = postings[i];
        if (scores[docIdx] === 0) {
          touched.push(docIdx);
        }
        const dl = this.docLengths[docIdx];
        const denom = tf + k1 * (1 - b + b * (dl / avgdl));
        scores[docIdx] += idf * ((tf * (k1 + 1)) / denom);
      }
    }

    const hits = touched.map((docIdx) => ({ docIdx, score: scores[docIdx] }));
    hits.sort((a, bHit) => bHit.score - a.score);
    return hits.slice(0, Math.min(topK, hits.length));
  }

  searchDense(query, topK = 50) {
    this.finalize();
    const nDocs = this.documents.length;
    if (nDocs === 0) return [];

    const qVec = projectDenseEmbedding(query, this.idfMap);
    const hits = [];
    const mat = this.denseMatrix;

    for (let docIdx = 0; docIdx < nDocs; docIdx += 1) {
      const base = docIdx * DENSE_DIM;
      let dot = 0;
      for (let d = 0; d < DENSE_DIM; d += 4) {
        dot +=
          qVec[d] * mat[base + d] +
          qVec[d + 1] * mat[base + d + 1] +
          qVec[d + 2] * mat[base + d + 2] +
          qVec[d + 3] * mat[base + d + 3];
      }
      if (dot > 0) {
        hits.push({ docIdx, score: dot });
      }
    }

    hits.sort((a, bHit) => bHit.score - a.score);
    return hits.slice(0, Math.min(topK, hits.length));
  }

  /**
   * Hybrid Okapi BM25 + 256-D Float32 Dense Cosine Retrieval fused via Reciprocal Rank Fusion (k = 60).
   */
  search(query, topK = 5) {
    const t0 = performance.now();
    this.finalize();
    const candidateDepth = Math.max(60, topK * 12);
    const bm25Hits = this.searchBm25(query, candidateDepth);
    const denseHits = this.searchDense(query, candidateDepth);
    const fused = reciprocalRankFusion([bm25Hits, denseHits], this.rrfK);

    const top = fused.slice(0, Math.min(topK, fused.length)).map((item, idx) => {
      const doc = this.documents[item.docIdx];
      return {
        rank: idx + 1,
        id: doc.id,
        category: doc.category,
        title: doc.title,
        snippet: doc.snippet,
        rrfScore: Number(item.rrfScore.toFixed(8)),
        bm25Rank: item.ranks[0] ?? null,
        bm25Score: item.scores[0] !== undefined ? Number(item.scores[0].toFixed(6)) : 0,
        denseRank: item.ranks[1] ?? null,
        denseScore: item.scores[1] !== undefined ? Number(item.scores[1].toFixed(6)) : 0,
        metadata: doc.metadata,
      };
    });

    return {
      query: String(query),
      elapsedMs: Number((performance.now() - t0).toFixed(3)),
      bm25CandidateCount: bm25Hits.length,
      denseCandidateCount: denseHits.length,
      results: top,
    };
  }

  stats() {
    this.finalize();
    const byCategory = {};
    for (const d of this.documents) {
      byCategory[d.category] = (byCategory[d.category] || 0) + 1;
    }
    return {
      totalDocuments: this.documents.length,
      vocabularyTerms: this.invertedIndex.size,
      avgDocLength: Number(this.avgDocLength.toFixed(2)),
      denseDimension: DENSE_DIM,
      bm25Params: { k1: this.k1, b: this.b },
      rrfK: this.rrfK,
      byCategory,
    };
  }
}

function readOpeningBytesReadOnly(absPath, maxBytes = 12288) {
  let fd;
  try {
    fd = fs.openSync(absPath, 'r');
    const buf = Buffer.allocUnsafe(maxBytes);
    const n = fs.readSync(fd, buf, 0, maxBytes, 0);
    return buf
      .subarray(0, n)
      .toString('utf8')
      .replace(/https?:\/\/\S+/g, ' ');
  } catch {
    return '';
  } finally {
    if (fd !== undefined) {
      try {
        fs.closeSync(fd);
      } catch {
        // ignore
      }
    }
  }
}

/**
 * Indexes:
 * 1. ORGANISM_GENESIS_TO_HEAD_GRAPH.json (all canonicalMilestones + deterministic commits sample)
 * 2. v72_organism/catalog/softwares_221_registry.json (all 221 softwares + specPath opening summaries)
 * 3. v72_organism/commerce/world_graph_156plus.json (all 172 worlds)
 * 4. v72_organism/harvest/handoff_index.md (harvested registry book headings & sections)
 */
export function buildOrganismHybridRag(repoRoot = '/root/provadia-forge') {
  const t0 = performance.now();
  const rag = new HybridDenseBm25Rag({ k1: BM25_K1, b: BM25_B, rrfK: RRF_K });

  const graphPath = path.join(repoRoot, 'ORGANISM_GENESIS_TO_HEAD_GRAPH.json');
  const softwaresPath = path.join(repoRoot, 'v72_organism/catalog/softwares_221_registry.json');
  const worldsPath = path.join(repoRoot, 'v72_organism/commerce/world_graph_156plus.json');
  const handoffPath = path.join(repoRoot, 'v72_organism/harvest/handoff_index.md');

  const genesisGraph = JSON.parse(fs.readFileSync(graphPath, 'utf8'));
  const softwaresRegistry = JSON.parse(fs.readFileSync(softwaresPath, 'utf8'));
  const worldsGraph = JSON.parse(fs.readFileSync(worldsPath, 'utf8'));
  const handoffMd = fs.existsSync(handoffPath) ? fs.readFileSync(handoffPath, 'utf8') : '';

  // 1a. Canonical Milestones
  const milestones = Array.isArray(genesisGraph.canonicalMilestones)
    ? genesisGraph.canonicalMilestones
    : [];
  for (const m of milestones) {
    rag.addDocument({
      id: m.id,
      category: 'MILESTONE',
      title: m.label,
      text: `Canonical Milestone ${m.id} ${m.label} Status ${m.status}`,
      metadata: { status: m.status },
    });
  }

  // 1b. Deterministic Commits Sample from gitCommitLineage (Genesis #1, strided sample, and HEAD)
  const commits = Array.isArray(genesisGraph.gitCommitLineage)
    ? genesisGraph.gitCommitLineage
    : [];
  if (commits.length > 0) {
    const stride = Math.max(1, Math.floor(commits.length / 80));
    const sampledIndices = new Set([0, commits.length - 1]);
    for (let i = 0; i < commits.length; i += stride) {
      sampledIndices.add(i);
    }
    for (const idx of sampledIndices) {
      const c = commits[idx];
      if (!c) continue;
      rag.addDocument({
        id: `COMMIT-${c.seq}`,
        category: 'GIT_COMMIT',
        title: `Commit #${c.seq}: ${c.subject}`,
        text: `Git Commit seq ${c.seq} sha ${c.sha} date ${c.date} ${c.subject}`,
        metadata: { seq: c.seq, sha: c.sha, date: c.date },
      });
    }
  }

  // 2. All 221 Softwares (+ read-only specPath Part 1 summaries for #143..#221) + Sections 12-14 Flagship Expansion (#222..#235 & 1,400 Modules)
  const expansionSwPath = path.join(repoRoot, 'v72_organism/catalog/softwares_222_235_expansion_registry.json');
  const expansionModPath = path.join(repoRoot, 'v72_organism/modules/modules_1400_mega_engineering_registry.json');
  const expansionSoftwares = fs.existsSync(expansionSwPath)
    ? JSON.parse(fs.readFileSync(expansionSwPath, 'utf8')).softwares || []
    : [];
  const expansionModules = fs.existsSync(expansionModPath)
    ? JSON.parse(fs.readFileSync(expansionModPath, 'utf8')).modules || []
    : [];

  const softwares = [
    ...(Array.isArray(softwaresRegistry.softwares) ? softwaresRegistry.softwares : []),
    ...expansionSoftwares,
  ];
  for (const sw of softwares) {
    const cleanTitle = String(sw.title || '').replace(/\\#/g, '#');
    const specExcerpt = sw.specPath
      ? readOpeningBytesReadOnly(path.resolve(repoRoot, sw.specPath), 12288)
      : '';
    rag.addDocument({
      id: `SW-${sw.softwareId}`,
      category: 'SOFTWARE',
      title: `#${sw.softwareId} (${sw.code}) — ${cleanTitle}`,
      text: `Software #${sw.softwareId} SW-${sw.softwareId} ${sw.code} Tier ${sw.tier || sw.valuationBand || 'MEGA'} Track ${sw.track} Modules ${sw.moduleCount} RetailCents ${sw.retailUsdCents} CoinCents ${sw.coinPriceUsdCents} ${cleanTitle}\n${specExcerpt}`,
      metadata: {
        softwareId: sw.softwareId,
        code: sw.code,
        tier: sw.tier || sw.valuationBand || 'MEGA',
        track: sw.track,
        moduleCount: sw.moduleCount,
        retailUsdCents: sw.retailUsdCents,
        coinPriceUsdCents: sw.coinPriceUsdCents,
      },
    });
  }

  for (const mod of expansionModules) {
    rag.addDocument({
      id: mod.moduleId,
      category: 'MEGA_ENGINEERING_MODULE',
      title: `${mod.moduleId} (${mod.sequentialModuleId}) — ${mod.title}`,
      text: `Module ${mod.moduleId} ${mod.sequentialModuleId} Suite #${mod.softwareId} ${mod.suiteCode} Engine ${mod.engineFamily} Standard ${mod.standardRef} Invariant ${mod.invariant} ${mod.title}`,
      metadata: {
        moduleId: mod.moduleId,
        sequentialModuleId: mod.sequentialModuleId,
        softwareId: mod.softwareId,
        suiteCode: mod.suiteCode,
        engineFamily: mod.engineFamily,
      },
    });
  }

  // 3. All 172 Worlds
  const worlds = Array.isArray(worldsGraph.nodes) ? worldsGraph.nodes : [];
  for (const w of worlds) {
    rag.addDocument({
      id: w.id,
      category: 'WORLD',
      title: `${w.id} — ${w.label}`,
      text: `World ${w.id} ${w.label} Dimension ${w.dimension} Category ${w.category} Regime ${w.checkoutRegime}`,
      metadata: {
        dimension: w.dimension,
        category: w.category,
        checkoutRegime: w.checkoutRegime,
        pos: w.pos,
      },
    });
  }

  // 4. Harvested Registry Book Headings & Sections from handoff_index.md (+ registryBooks metadata)
  if (handoffMd) {
    const lines = handoffMd.split(/\r?\n/);
    let currentHeading = '';
    let buffer = [];
    let sectionSeq = 0;

    const flushHeading = () => {
      if (!currentHeading) return;
      sectionSeq += 1;
      const body = buffer.join(' ').slice(0, 1200);
      rag.addDocument({
        id: `HANDOFF-SEC-${String(sectionSeq).padStart(2, '0')}`,
        category: 'REGISTRY_BOOK_HEADING',
        title: currentHeading,
        text: `${currentHeading} ${body}`,
        metadata: { source: 'v72_organism/harvest/handoff_index.md', sectionSeq },
      });
    };

    for (const line of lines) {
      const headingMatch = line.match(/^(#{1,3})\s+(.+)$/);
      if (headingMatch) {
        flushHeading();
        currentHeading = headingMatch[2].replace(/\*\*/g, '').replace(/\\#/g, '#').trim();
        buffer = [];
      } else if (currentHeading && line.trim()) {
        buffer.push(line.replace(/\\#/g, '#').trim());
      }
    }
    flushHeading();
  }

  const registryBooks = Array.isArray(genesisGraph.registryBooks) ? genesisGraph.registryBooks : [];
  for (const rb of registryBooks) {
    const bookSnippet = rb.path
      ? readOpeningBytesReadOnly(path.resolve(repoRoot, rb.path), 1400)
      : '';
    rag.addDocument({
      id: `BOOK-${rb.name}`,
      category: 'REGISTRY_BOOK',
      title: `Registry Book: ${rb.name}`,
      text: `${rb.name} ${rb.path} sha256 ${rb.sha256} ${bookSnippet}`,
      metadata: { path: rb.path, bytes: rb.bytes, sha256: rb.sha256 },
    });
  }

  rag.finalize();
  rag.buildElapsedMs = Number((performance.now() - t0).toFixed(3));
  return rag;
}
