/**
 * PROVADIA v48.0.0-LIVE — W01 ONEJOBKITS 10 LIVING INSTRUMENT PDFs & .PRV.HTML TWINS
 * ====================================================================================
 * Pure Browser ES Module · Zero External PDF Libraries · %PDF-1.7 AcroForm + /JS Generator
 */

import { ONEJOBKITS_10_LIVING_PDFS } from './provadia_v48_living_catalog.mjs';
import { openCheckout4RailModal } from './provadia_checkout_4rail_v48.mjs';

export function calculateOneJobKitMetrics(kitId, inputA = 100, inputB = 20) {
  const a = Number(inputA || 0);
  const b = Number(inputB || 0);
  switch (kitId) {
    case 'ojk_01_prop_firm':
      return { primaryLabel: 'Max Position Risk ($)', primaryValue: Number((a * (b / 100)).toFixed(2)), formula: 'AccountBalance * (RiskPct / 100)' };
    case 'ojk_02_job_quote':
      return { primaryLabel: 'Total Bid Quote ($)', primaryValue: Number((a * b + 150).toFixed(2)), formula: 'LaborHours * HourlyRate + Materials($150)' };
    case 'ojk_03_tax_reserve':
      return { primaryLabel: 'Tax Reserve Set-Aside ($)', primaryValue: Number((a * (b / 100)).toFixed(2)), formula: 'NetProfit * (EffectiveTaxPct / 100)' };
    case 'ojk_04_rent_roi':
      return { primaryLabel: 'Annual Cash-on-Cash (%)', primaryValue: a > 0 ? Number((((b * 12) / a) * 100).toFixed(2)) : 0, formula: '(MonthlyNetCash * 12 / CashInvested) * 100' };
    case 'ojk_05_coin_launch':
      return { primaryLabel: 'Implied FDV ($)', primaryValue: Number((a * b).toFixed(2)), formula: 'TotalSupply * TargetUnitPrice' };
    case 'ojk_06_invoice_net':
      return { primaryLabel: 'Invoice Net Due ($)', primaryValue: Number((a * (1 + b / 100)).toFixed(2)), formula: 'Subtotal * (1 + FeeOrTaxPct / 100)' };
    case 'ojk_07_solar_payback':
      return { primaryLabel: 'Payback Years', primaryValue: b > 0 ? Number((a / (b * 12)).toFixed(2)) : 0, formula: 'SystemCost / (MonthlySavings * 12)' };
    case 'ojk_08_freelance_rate':
      return { primaryLabel: 'Hourly Target ($/hr)', primaryValue: b > 0 ? Number(((a * 1.3) / (b * 48)).toFixed(2)) : 0, formula: '(AnnualGoal * 1.30Overhead) / (WeeklyHours * 48)' };
    case 'ojk_09_import_margin':
      return { primaryLabel: 'Gross Margin (%)', primaryValue: a > 0 ? Number((((a - b) / a) * 100).toFixed(2)) : 0, formula: '((Retail - LandedCost) / Retail) * 100' };
    case 'ojk_10_store_dna':
    default:
      return { primaryLabel: 'Projected 30d Conversion Value ($)', primaryValue: Number((a * b * 0.035).toFixed(2)), formula: 'MonthlyVisitors * AvgOrderValue * 3.5%Conv' };
  }
}

function pdfEscape(str) {
  return String(str || '').replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

/**
 * Generates a valid binary %PDF-1.7 AcroForm instrument with embedded /JS Auto-Calculation script.
 */
export function buildInteractiveAcroFormPdfBytes(kit, inputA = 1000, inputB = 15) {
  const res = calculateOneJobKitMetrics(kit.id, inputA, inputB);
  const acroJs = [
    `var a = Number(this.getField("InputA").value || 0);`,
    `var b = Number(this.getField("InputB").value || 0);`,
    `event.value = (a + b).toFixed(2);`,
  ].join(' ');

  const streamText = [
    'BT',
    '/F1 16 Tf',
    '48 740 Td',
    `(${pdfEscape('PROVADIA ONEJOBKITS LIVING INSTRUMENT PDF v48.0.0')}) Tj`,
    '/F1 13 Tf',
    '0 -28 Td',
    `(${pdfEscape(`${kit.title} (${kit.id}) · USD $${kit.usdPrice} / Coin -20% $${(kit.usdPrice * 0.8).toFixed(2)}`)}) Tj`,
    '/F1 11 Tf',
    '0 -24 Td',
    `(${pdfEscape(`Formula: ${res.formula}`)}) Tj`,
    '0 -22 Td',
    `(${pdfEscape(`Initial Input A: ${inputA}   |   Input B: ${inputB}`)}) Tj`,
    '0 -22 Td',
    `(${pdfEscape(`${res.primaryLabel}: ${res.primaryValue}`)}) Tj`,
    '0 -28 Td',
    `(${pdfEscape('AcroForm fields InputA, InputB, and OutputResult carry live /JS calculation below:')}) Tj`,
    'ET',
  ].join('\n');

  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R /AcroForm << /Fields [6 0 R 7 0 R 8 0 R] /NeedAppearances true >> >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R /Annots [6 0 R 7 0 R 8 0 R] >>\nendobj\n',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    `5 0 obj\n<< /Length ${streamText.length} >>\nstream\n${streamText}\nendstream\nendobj\n`,
    `6 0 obj\n<< /Type /Annot /Subtype /Widget /FT /Tx /T (InputA) /V (${pdfEscape(String(inputA))}) /Rect [48 560 220 584] /P 3 0 R >>\nendobj\n`,
    `7 0 obj\n<< /Type /Annot /Subtype /Widget /FT /Tx /T (InputB) /V (${pdfEscape(String(inputB))}) /Rect [240 560 412 584] /P 3 0 R >>\nendobj\n`,
    `8 0 obj\n<< /Type /Annot /Subtype /Widget /FT /Tx /T (OutputResult) /V (${pdfEscape(String(res.primaryValue))}) /Rect [48 515 412 542] /AA << /C << /S /JavaScript /JS (${pdfEscape(acroJs)}) >> >> /P 3 0 R >>\nendobj\n`,
  ];

  let out = '%PDF-1.7\n%PROVADIA_LIVING_INSTRUMENT_V48\n';
  const offsets = [0];
  for (const obj of objects) {
    offsets.push(out.length);
    out += obj;
  }
  const xrefPos = out.length;
  out += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i += 1) {
    out += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  out += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`;
  return new TextEncoder().encode(out);
}

export function buildPrvHtmlTwinString(kit, inputA = 1000, inputB = 15) {
  const res = calculateOneJobKitMetrics(kit.id, inputA, inputB);
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"/><title>${kit.title} (.prv.html Twin)</title></head><body style="background:#050b16;color:#eef6ff;font-family:Segoe UI,sans-serif;padding:24px;"><h1>${kit.title}</h1><p>${res.formula}</p><label>A: <input id="a" type="number" value="${inputA}"/></label> <label>B: <input id="b" type="number" value="${inputB}"/></label><h2 id="out">${res.primaryLabel}: ${res.primaryValue}</h2><script>const fn=${calculateOneJobKitMetrics.toString()};document.querySelectorAll('input').forEach(el=>el.oninput=()=>{const r=fn('${kit.id}',a.value,b.value);out.textContent=r.primaryLabel+': '+r.primaryValue;});</script></body></html>`;
}

function downloadBytes(name, mime, bytesOrStr) {
  const blob = new Blob([bytesOrStr], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function mountW01OneJobKitsScrollsDock() {
  if (typeof document === 'undefined' || document.getElementById('w01-onejobkits-scrolls-dock')) return null;

  const dock = document.createElement('section');
  dock.id = 'w01-onejobkits-scrolls-dock';
  dock.style.cssText = [
    'position:fixed;left:14px;bottom:14px;z-index:58;',
    'width:min(440px,calc(100vw - 28px));max-height:46vh;overflow-y:auto;',
    'padding:12px;border-radius:14px;background:rgba(5,12,24,0.93);',
    'border:1px solid rgba(240,201,117,0.52);box-shadow:0 18px 50px rgba(0,0,0,0.8);',
    'font-family:Segoe UI,system-ui,sans-serif;color:#f3f8ff;display:flex;flex-direction:column;gap:8px;',
  ].join('');

  dock.innerHTML = [
    '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">',
    '  <div style="font-size:11px;font-weight:800;letter-spacing:0.1em;color:#f0c975;">W01 // 10 ONEJOBKITS LIVING INSTRUMENT PDFs</div>',
    '  <button id="w01-ojk-toggle" type="button" style="min-height:30px;padding:4px 8px;border-radius:6px;border:1px solid #54ecff;background:rgba(14,116,144,0.28);color:#aef6ff;font-size:10px;cursor:pointer;">Collapse</button>',
    '</div>',
    '<div id="w01-ojk-body" style="display:flex;flex-direction:column;gap:8px;">',
    '  <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">',
    '    <label style="font-size:10px;color:#cbd5e1;">A: <input id="w01-ojk-a" type="number" value="10000" style="width:82px;padding:4px 6px;border-radius:6px;border:1px solid #54ecff;background:#030812;color:#fff;font-size:11px;" /></label>',
    '    <label style="font-size:10px;color:#cbd5e1;">B: <input id="w01-ojk-b" type="number" value="15" style="width:68px;padding:4px 6px;border-radius:6px;border:1px solid #54ecff;background:#030812;color:#fff;font-size:11px;" /></label>',
    '  </div>',
    '  <div id="w01-ojk-list" style="display:flex;flex-direction:column;gap:6px;"></div>',
    '</div>',
  ].join('');
  document.body.appendChild(dock);

  const listEl = document.getElementById('w01-ojk-list');
  const bodyEl = document.getElementById('w01-ojk-body');

  function renderCards() {
    const a = Number(document.getElementById('w01-ojk-a')?.value || 10000);
    const b = Number(document.getElementById('w01-ojk-b')?.value || 15);
    listEl.innerHTML = '';
    for (const kit of ONEJOBKITS_10_LIVING_PDFS) {
      const m = calculateOneJobKitMetrics(kit.id, a, b);
      const card = document.createElement('div');
      card.style.cssText = 'padding:8px;border-radius:10px;background:rgba(15,23,42,0.85);border:1px solid rgba(84,236,255,0.28);display:flex;flex-direction:column;gap:5px;';
      card.innerHTML = [
        `<div style="display:flex;justify-content:space-between;gap:6px;"><strong style="font-size:11.5px;color:#67e8f9;">${kit.title}</strong><span style="font-size:10px;color:#fde047;">$${kit.usdPrice} · Coin $${(kit.usdPrice * 0.8).toFixed(2)}</span></div>`,
        `<div style="font-size:10px;color:#5ceab8;">${m.primaryLabel}: <strong>${m.primaryValue}</strong></div>`,
        '<div style="display:flex;flex-wrap:wrap;gap:5px;">',
        `  <button type="button" data-pdf="${kit.id}" style="min-height:30px;padding:3px 8px;border-radius:6px;border:1px solid #54ecff;background:rgba(14,116,144,0.28);color:#ecfeff;font-size:10px;cursor:pointer;">Download .PDF</button>`,
        `  <button type="button" data-prv="${kit.id}" style="min-height:30px;padding:3px 8px;border-radius:6px;border:1px solid #f0c975;background:rgba(240,201,117,0.16);color:#fff4cc;font-size:10px;cursor:pointer;">Download .prv.html</button>`,
        `  <button type="button" data-buy="${kit.id}" style="min-height:30px;padding:3px 8px;border-radius:6px;border:1px solid #5ceab8;background:rgba(16,185,129,0.18);color:#5ceab8;font-size:10px;font-weight:700;cursor:pointer;">4-Rail Buy (-20%)</button>`,
        '</div>',
      ].join('');
      card.querySelector('[data-pdf]').onclick = () => {
        const bytes = buildInteractiveAcroFormPdfBytes(kit, a, b);
        downloadBytes(`${kit.id}.pdf`, 'application/pdf', bytes);
      };
      card.querySelector('[data-prv]').onclick = () => {
        downloadBytes(`${kit.id}.prv.html`, 'text/html', buildPrvHtmlTwinString(kit, a, b));
      };
      card.querySelector('[data-buy]').onclick = () => {
        openCheckout4RailModal({ id: kit.id, title: kit.title, kind: 'onejobkits_pdf', usdPrice: kit.usdPrice });
      };
      listEl.appendChild(card);
    }
  }

  document.getElementById('w01-ojk-a').oninput = renderCards;
  document.getElementById('w01-ojk-b').oninput = renderCards;
  document.getElementById('w01-ojk-toggle').onclick = () => {
    const hidden = bodyEl.style.display === 'none';
    bodyEl.style.display = hidden ? 'flex' : 'none';
    document.getElementById('w01-ojk-toggle').textContent = hidden ? 'Collapse' : '10 PDFs';
  };
  renderCards();
  window.W01_ONEJOBKITS = { ONEJOBKITS_10_LIVING_PDFS, calculateOneJobKitMetrics, buildInteractiveAcroFormPdfBytes, buildPrvHtmlTwinString };
  return window.W01_ONEJOBKITS;
}

if (typeof document !== 'undefined') {
  const pathLow = (window.location?.pathname || '').toLowerCase();
  if (pathLow.includes('w01_eternal_archive_world')) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountW01OneJobKitsScrollsDock);
    else mountW01OneJobKitsScrollsDock();
  }
}
