/**
 * PROVADIA v49.0.0 — Worldwide Localization & 14-Currency FX Engine
 * =================================================================
 * Clean-room UTF-8 NO-BOM ES Module · Zero Paid External API Burn
 * Languages (8): EN, ES, PT-BR, JA, KO, ZH, DE, FR
 * Currencies (14): USD, EUR, GBP, CAD, AUD, JPY, KRW, CNY, BRL, MXN, NGN, KES, ZAR, INR
 */

export const SUPPORTED_LANGUAGES = Object.freeze([
  { code: 'EN', label: 'English', region: 'Global / NA / UK / AU' },
  { code: 'ES', label: 'Español', region: 'España / LATAM' },
  { code: 'PT-BR', label: 'Português (BR)', region: 'Brasil' },
  { code: 'JA', label: '日本語', region: '日本' },
  { code: 'KO', label: '한국어', region: '대한민국' },
  { code: 'ZH', label: '简体中文', region: '中国 / 华语区' },
  { code: 'DE', label: 'Deutsch', region: 'DACH / EU' },
  { code: 'FR', label: 'Français', region: 'France / Afrique / CA' },
]);

export const SUPPORTED_CURRENCIES = Object.freeze([
  { code: 'USD', symbol: '$', decimals: 2, defaultRate: 1.0, name: 'US Dollar' },
  { code: 'EUR', symbol: '€', decimals: 2, defaultRate: 0.92, name: 'Euro' },
  { code: 'GBP', symbol: '£', decimals: 2, defaultRate: 0.79, name: 'British Pound' },
  { code: 'CAD', symbol: 'CA$', decimals: 2, defaultRate: 1.38, name: 'Canadian Dollar' },
  { code: 'AUD', symbol: 'A$', decimals: 2, defaultRate: 1.53, name: 'Australian Dollar' },
  { code: 'JPY', symbol: '¥', decimals: 0, defaultRate: 152.5, name: 'Japanese Yen' },
  { code: 'KRW', symbol: '₩', decimals: 0, defaultRate: 1390.0, name: 'South Korean Won' },
  { code: 'CNY', symbol: '¥', decimals: 2, defaultRate: 7.24, name: 'Chinese Yuan' },
  { code: 'BRL', symbol: 'R$', decimals: 2, defaultRate: 5.75, name: 'Brazilian Real' },
  { code: 'MXN', symbol: 'MX$', decimals: 2, defaultRate: 20.1, name: 'Mexican Peso' },
  { code: 'NGN', symbol: '₦', decimals: 0, defaultRate: 1640.0, name: 'Nigerian Naira' },
  { code: 'KES', symbol: 'KSh ', decimals: 0, defaultRate: 129.0, name: 'Kenyan Shilling' },
  { code: 'ZAR', symbol: 'R', decimals: 2, defaultRate: 18.1, name: 'South African Rand' },
  { code: 'INR', symbol: '₹', decimals: 0, defaultRate: 84.4, name: 'Indian Rupee' },
]);

export const I18N_DICTIONARY = Object.freeze({
  EN: {
    crownTitle: 'PROVADIA 4x 20-IN-1 HOROLOGICAL SOFTWARE QUARTET (116 LIVING SOFTWARES)',
    crownSubtitle: '80 Live Super-Suite Blades + 36 World Flagships · Shared Local SQLite-WASM/OPFS Vault · Zero Monthly SaaS Subscriptions',
    counterSuites: '4 Flagship 20-in-1 Living Horology Super-Suites (80 Integrated Blades)',
    counterStandalone: '26 Hero & Standalone World Flagships + 10 OneJobKits PDFs (36 Flagships)',
    counterPdfs: '10 OneJobKits Living Instrument PDFs',
    loadDemo: '1-Click Load Live Demo Project',
    exportFile: 'Export Open File',
    saveVault: 'Save Encrypted Snapshot',
    buyPerpetual: 'Buy Perpetual (-10% Coin/Contract)',
    muteAudio: 'Mute Chime (Muted)',
    unmuteAudio: '432Hz Chime Off · Unmute',
    audioLive: '432Hz Chime On · Mute',
    savingsLabel: '3-Year SaaS Drain Saved',
    openStudio: 'Open Full Workstation',
    closeStudio: 'Return to Hologram Ring',
    stageNames: {
      PRESENT: 'Stage 1 · PRESENT',
      AWAKEN: 'Stage 2 · AWAKEN',
      SEPARATE: 'Stage 3 · SEPARATE (20 Blades)',
      REVEAL: 'Stage 4 · REVEAL (Telemetry & CAD)',
      EXPLAIN: 'Stage 5 · EXPLAIN (Solnik MCR-0150)',
      DEMONSTRATE: 'Stage 6 · DEMONSTRATE (<16ms Studio)',
      REASSEMBLE: 'Stage 7 · REASSEMBLE (SHA-256 Sealed)',
    },
    solnikHint: 'Solnik (MCR-0150) runs 100% locally at $0.00 house cloud cost.',
  },
  ES: {
    crownTitle: 'TRILOGÍA DE HOLOGRAMAS VIVOS PROVADIA 20-EN-1',
    crownSubtitle: '60 Módulos Activos de Software · Bóveda Local SQLite-WASM/OPFS · Cero Suscripciones Mensuales',
    counterSuites: '3 Super-Suites Generacionales 20-en-1 (60 Módulos Integrados)',
    counterStandalone: '25 Softwares Vivos Independientes',
    counterPdfs: '10 PDFs Instrumento Vivo OneJobKits',
    loadDemo: 'Cargar Proyecto Demo en 1 Clic',
    exportFile: 'Exportar Archivo Abierto',
    saveVault: 'Guardar Instantánea Cifrada',
    buyPerpetual: 'Comprar Perpetuo (-10% Coin/Contrato)',
    muteAudio: 'Silenciar Timbre',
    unmuteAudio: 'Timbre 432Hz Apagado · Activar',
    audioLive: 'Timbre 432Hz Activo · Silenciar',
    savingsLabel: 'Ahorro en 3 Años vs SaaS',
    openStudio: 'Abrir Estación Completa',
    closeStudio: 'Volver al Anillo Holográfico',
    stageNames: {
      PRESENT: 'Etapa 1 · PRESENTAR',
      AWAKEN: 'Etapa 2 · DESPERTAR',
      SEPARATE: 'Etapa 3 · SEPARAR (20 Hojas)',
      REVEAL: 'Etapa 4 · REVELAR (Telemetría)',
      EXPLAIN: 'Etapa 5 · EXPLICAR (Solnik)',
      DEMONSTRATE: 'Etapa 6 · DEMOSTRAR (<16ms)',
      REASSEMBLE: 'Etapa 7 · REENSAMBLAR (SHA-256)',
    },
    solnikHint: 'Solnik (MCR-0150) opera 100% en tu equipo con $0.00 costo nube.',
  },
  'PT-BR': {
    crownTitle: 'TRILOGIA HOLOGRÁFICA VIVA PROVADIA 20-EM-1',
    crownSubtitle: '60 Ferramentas Reais Integradas · Cofre Local SQLite-WASM/OPFS · Zero Mensalidade SaaS',
    counterSuites: '3 Super-Suítes Geracionais 20-em-1 (60 Módulos Integrados)',
    counterStandalone: '25 Softwares Vivos Individuais',
    counterPdfs: '10 PDFs Instrumento Vivo OneJobKits',
    loadDemo: 'Carregar Projeto Demo em 1 Clique',
    exportFile: 'Exportar Arquivo Aberto',
    saveVault: 'Salvar Snapshot Criptografado',
    buyPerpetual: 'Comprar Perpétuo (-10% Coin/Contrato)',
    muteAudio: 'Silenciar Som',
    unmuteAudio: 'Tom 432Hz Desligado · Ativar',
    audioLive: 'Tom 432Hz Ativo · Silenciar',
    savingsLabel: 'Economia em 3 Anos vs SaaS',
    openStudio: 'Abrir Estação Completa',
    closeStudio: 'Voltar ao Anel Holográfico',
    stageNames: {
      PRESENT: 'Etapa 1 · APRESENTAR',
      AWAKEN: 'Etapa 2 · DESPERTAR',
      SEPARATE: 'Etapa 3 · SEPARAR (20 Lâminas)',
      REVEAL: 'Etapa 4 · REVELAR (Telemetria)',
      EXPLAIN: 'Etapa 5 · EXPLICAR (Solnik)',
      DEMONSTRATE: 'Etapa 6 · DEMONSTRAR (<16ms)',
      REASSEMBLE: 'Etapa 7 · REAGRUPAR (SHA-256)',
    },
    solnikHint: 'Solnik (MCR-0150) roda 100% local a custo $0.00 de nuvem.',
  },
  JA: {
    crownTitle: 'PROVADIA 20-IN-1 立体ホログラム・ソフトウェア三部作',
    crownSubtitle: '60種類の実働ソフトウェアブレード・共有SQLite-WASM/OPFS暗号化ボルト・月額課金ゼロ',
    counterSuites: '3つの世代別 20-in-1 ホログラム・スーパースイート（計60ブレード）',
    counterStandalone: '25本の単体リビングソフトウェア',
    counterPdfs: '10本のOneJobKitsインテリジェントPDF',
    loadDemo: 'ワンクリックでデモ読込',
    exportFile: 'オープン形式で書出し',
    saveVault: '暗号化スナップショット保存',
    buyPerpetual: '買い切り購入 (-10% Coin/契約)',
    muteAudio: 'ミュート切替',
    unmuteAudio: '432Hzチャイム停止中・解除',
    audioLive: '432Hzチャイム再生中・消音',
    savingsLabel: '3年間のSaaS月額削減額',
    openStudio: 'フルスタジオを開く',
    closeStudio: 'ホログラムリングへ戻る',
    stageNames: {
      PRESENT: '第1段階 · 出現 (PRESENT)',
      AWAKEN: '第2段階 · 覚醒 (AWAKEN)',
      SEPARATE: '第3段階 · 分離 (20ブレード)',
      REVEAL: '第4段階 · 透過 (CAD解析)',
      EXPLAIN: '第5段階 · 解説 (Solnik)',
      DEMONSTRATE: '第6段階 · 稼働 (<16ms実装)',
      REASSEMBLE: '第7段階 · 再統合 (SHA-256)',
    },
    solnikHint: 'Solnik (MCR-0150) はクラウド課金$0.00で完全ローカル動作します。',
  },
  KO: {
    crownTitle: 'PROVADIA 20-IN-1 리빙 홀로그램 소프트웨어 트릴로지',
    crownSubtitle: '60개 실동작 소프트웨어 블레이드 · 로컬 SQLite-WASM/OPFS 암호화 금고 · 월 구독료 ZERO',
    counterSuites: '3대 세대별 20-in-1 홀로그램 슈퍼 스위트 (통합 60블레이드)',
    counterStandalone: '25종 독립형 리빙 소프트웨어',
    counterPdfs: '10종 OneJobKits 리빙 PDF',
    loadDemo: '원클릭 데모 프로젝트 불러오기',
    exportFile: '오픈 파일 내보내기',
    saveVault: '암호화 스냅샷 저장',
    buyPerpetual: '영구 소장 구매 (-10% 코인/컨트랙트)',
    muteAudio: '음소거 전환',
    unmuteAudio: '432Hz 차임 음소거 · 켜기',
    audioLive: '432Hz 차임 켜짐 · 끄기',
    savingsLabel: '3년 SaaS 구독 절감액',
    openStudio: '전체 워크스테이션 열기',
    closeStudio: '홀로그램 링으로 복귀',
    stageNames: {
      PRESENT: '1단계 · 현현 (PRESENT)',
      AWAKEN: '2단계 · 각성 (AWAKEN)',
      SEPARATE: '3단계 · 분리 (20 블레이드)',
      REVEAL: '4단계 · 투시 (CAD/지표)',
      EXPLAIN: '5단계 · 설명 (Solnik)',
      DEMONSTRATE: '6단계 · 실연 (<16ms 작업실)',
      REASSEMBLE: '7단계 · 재결합 (SHA-256)',
    },
    solnikHint: 'Solnik (MCR-0150)은 클라우드 비용 $0.00로 100% 로컬 실행됩니다.',
  },
  ZH: {
    crownTitle: 'PROVADIA 20合1 立体全息软件三部曲',
    crownSubtitle: '60款全功能工作刀片 · 本地加密 SQLite-WASM/OPFS 统一金库 · 告别永久月租',
    counterSuites: '3大旗舰跨代20合1全息超级套件（共60个集成软件刀片）',
    counterStandalone: '25款独立永续活跃软件',
    counterPdfs: '10份 OneJobKits 智能仪器 PDF',
    loadDemo: '一键载入实时演示项目',
    exportFile: '导出开放格式文件',
    saveVault: '保存加密金库快照',
    buyPerpetual: '永久买断 (-10% 代币/合约)',
    muteAudio: '静音切换',
    unmuteAudio: '432Hz 提示音已静音 · 开启',
    audioLive: '432Hz 提示音运行中 · 静音',
    savingsLabel: '3年节省SaaS订阅费用',
    openStudio: '打开全功能工作站',
    closeStudio: '返回全息旋转环',
    stageNames: {
      PRESENT: '第1阶段 · 呈现 (PRESENT)',
      AWAKEN: '第2阶段 · 唤醒 (AWAKEN)',
      SEPARATE: '第3阶段 · 分离 (20刀片)',
      REVEAL: '第4阶段 · 透视 (遥测指标)',
      EXPLAIN: '第5阶段 · 讲解 (Solnik)',
      DEMONSTRATE: '第6阶段 · 实战 (<16ms工作台)',
      REASSEMBLE: '第7阶段 · 聚合封装 (SHA-256)',
    },
    solnikHint: 'Solnik (MCR-0150) 纯本地运行，零云端推理账单。',
  },
  DE: {
    crownTitle: 'PROVADIA 20-IN-1 HOLOGRAMM-SOFTWARE-TRILOGIE',
    crownSubtitle: '60 Aktive Software-Blades · Lokaler SQLite-WASM/OPFS-Tresor · Keine Abo-Fallen',
    counterSuites: '3 Flaggschiff 20-in-1 Hologramm-Super-Suites (60 Integrierte Blades)',
    counterStandalone: '25 Eigenständige Living-Softwares',
    counterPdfs: '10 OneJobKits Interaktive PDF-Instrumente',
    loadDemo: '1-Klick Live-Demo laden',
    exportFile: 'Offene Datei exportieren',
    saveVault: 'Verschlüsselten Snapshot sichern',
    buyPerpetual: 'Dauerlizenz kaufen (-10% Coin/Vertrag)',
    muteAudio: 'Ton umschalten',
    unmuteAudio: '432Hz Ton aus · Einschalten',
    audioLive: '432Hz Ton aktiv · Stummschalten',
    savingsLabel: '3-Jahres-SaaS-Ersparnis',
    openStudio: 'Voll-Workstation öffnen',
    closeStudio: 'Zurück zum Hologramm-Ring',
    stageNames: {
      PRESENT: 'Stufe 1 · PRÄSENTIEREN',
      AWAKEN: 'Stufe 2 · ERWECKEN',
      SEPARATE: 'Stufe 3 · TRENNEN (20 Blades)',
      REVEAL: 'Stufe 4 · ENTHÜLLEN (CAD)',
      EXPLAIN: 'Stufe 5 · ERKLÄREN (Solnik)',
      DEMONSTRATE: 'Stufe 6 · DEMONSTRIEREN (<16ms)',
      REASSEMBLE: 'Stufe 7 · VERSIEGELN (SHA-256)',
    },
    solnikHint: 'Solnik (MCR-0150) läuft 100 % lokal ohne Cloud-Kosten.',
  },
  FR: {
    crownTitle: 'TRILOGIE HOLOGRAPHIQUE VIVANTE PROVADIA 20-EN-1',
    crownSubtitle: '60 Modules Actifs · Coffre Local SQLite-WASM/OPFS · Zéro Abonnement Mensuel',
    counterSuites: '3 Super-Suites Générationnelles 20-en-1 (60 Modules Intégrés)',
    counterStandalone: '25 Logiciels Vivants Autonomes',
    counterPdfs: '10 PDFs Instruments Vivants OneJobKits',
    loadDemo: 'Charger Projet Démo en 1 Clic',
    exportFile: 'Exporter Fichier Ouvert',
    saveVault: 'Sauvegarder Instantané Chiffré',
    buyPerpetual: 'Acheter Licence Perpétuelle (-10% Coin/Contrat)',
    muteAudio: 'Couper le son',
    unmuteAudio: 'Carillon 432Hz coupé · Activer',
    audioLive: 'Carillon 432Hz actif · Couper',
    savingsLabel: 'Économies SaaS sur 3 Ans',
    openStudio: 'Ouvrir Studio Complet',
    closeStudio: 'Retour Anneau Holographique',
    stageNames: {
      PRESENT: 'Étape 1 · PRÉSENTER',
      AWAKEN: 'Étape 2 · ÉVEILLER',
      SEPARATE: 'Étape 3 · SÉPARER (20 Lames)',
      REVEAL: 'Étape 4 · RÉVÉLER (Télémétrie)',
      EXPLAIN: 'Étape 5 · EXPLIQUER (Solnik)',
      DEMONSTRATE: 'Étape 6 · DÉMONTRER (<16ms)',
      REASSEMBLE: 'Étape 7 · RÉASSEMBLER (SHA-256)',
    },
    solnikHint: 'Solnik (MCR-0150) fonctionne 100 % en local à $0.00 de coût cloud.',
  },
});

const LS_LANG = 'provadia.v49.uiLang';
const LS_CURR = 'provadia.v49.uiCurrency';
const LS_FX_CUSTOM = 'provadia.v49.fxOverrides';

class ProvadiaI18nFxController {
  constructor() {
    this.lang = 'EN';
    this.currency = 'USD';
    this.customRates = {};
    this.listeners = new Set();
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        const l = window.localStorage.getItem(LS_LANG);
        if (l && I18N_DICTIONARY[l]) this.lang = l;
        const c = window.localStorage.getItem(LS_CURR);
        if (c && SUPPORTED_CURRENCIES.some((x) => x.code === c)) this.currency = c;
        const r = window.localStorage.getItem(LS_FX_CUSTOM);
        if (r) this.customRates = JSON.parse(r) || {};
      } catch { /* ignore */ }
    }
  }

  getStrings(langCode = this.lang) {
    return I18N_DICTIONARY[langCode] || I18N_DICTIONARY.EN;
  }

  t(key, langCode = this.lang) {
    const dict = this.getStrings(langCode);
    return dict[key] ?? I18N_DICTIONARY.EN[key] ?? key;
  }

  setLanguage(langCode) {
    const clean = String(langCode || 'EN').toUpperCase();
    if (!I18N_DICTIONARY[clean]) throw new Error(`Unsupported language: ${langCode}`);
    this.lang = clean;
    try { if (typeof window !== 'undefined') window.localStorage.setItem(LS_LANG, clean); } catch { /* ignore */ }
    this.emit();
    return this.getStrings(clean);
  }

  getCurrencySpec(code = this.currency) {
    return SUPPORTED_CURRENCIES.find((c) => c.code === String(code || 'USD').toUpperCase()) || SUPPORTED_CURRENCIES[0];
  }

  getFxRate(code = this.currency) {
    const spec = this.getCurrencySpec(code);
    const custom = Number(this.customRates[spec.code]);
    return custom > 0 ? custom : spec.defaultRate;
  }

  setCurrency(code) {
    const spec = this.getCurrencySpec(code);
    this.currency = spec.code;
    try { if (typeof window !== 'undefined') window.localStorage.setItem(LS_CURR, spec.code); } catch { /* ignore */ }
    this.emit();
    return spec;
  }

  setOfflineFxRate(code, rate) {
    const spec = this.getCurrencySpec(code);
    const num = Number(rate);
    if (!Number.isFinite(num) || num <= 0) throw new Error('Invalid FX rate');
    this.customRates[spec.code] = num;
    try { if (typeof window !== 'undefined') window.localStorage.setItem(LS_FX_CUSTOM, JSON.stringify(this.customRates)); } catch { /* ignore */ }
    this.emit();
    return num;
  }

  async syncLiveFxRatesOptional() {
    if (typeof fetch !== 'function' || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
      return { ok: false, offline: true, ratesCount: SUPPORTED_CURRENCIES.length };
    }
    try {
      const res = await fetch('https://open.er-api.com/v6/latest/USD', { signal: AbortSignal.timeout(4000) });
      if (!res.ok) return { ok: false, status: res.status };
      const data = await res.json();
      if (data && data.rates) {
        let updated = 0;
        for (const c of SUPPORTED_CURRENCIES) {
          if (c.code !== 'USD' && Number(data.rates[c.code]) > 0) {
            this.customRates[c.code] = Number(data.rates[c.code]);
            updated += 1;
          }
        }
        try { if (typeof window !== 'undefined') window.localStorage.setItem(LS_FX_CUSTOM, JSON.stringify(this.customRates)); } catch { /* ignore */ }
        this.emit();
        return { ok: true, offline: false, updated };
      }
    } catch { /* fallback cleanly to configured offline FX */ }
    return { ok: false, offlineFallbackActive: true, ratesCount: SUPPORTED_CURRENCIES.length };
  }

  convertUsd(usdAmount, currencyCode = this.currency) {
    const spec = this.getCurrencySpec(currencyCode);
    const rate = this.getFxRate(spec.code);
    return Number((Number(usdAmount || 0) * rate).toFixed(spec.decimals));
  }

  formatCurrency(usdAmount, currencyCode = this.currency) {
    const spec = this.getCurrencySpec(currencyCode);
    const val = this.convertUsd(usdAmount, spec.code);
    const formatted = val.toLocaleString('en-US', {
      minimumFractionDigits: spec.decimals,
      maximumFractionDigits: spec.decimals,
    });
    return `${spec.symbol}${formatted} ${spec.code}`;
  }

  subscribe(fn) {
    if (typeof fn === 'function') this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit() {
    const snap = { lang: this.lang, currency: this.currency, strings: this.getStrings(this.lang) };
    for (const fn of this.listeners) {
      try { fn(snap); } catch { /* ignore */ }
    }
  }
}

export const i18nFx = new ProvadiaI18nFxController();
if (typeof window !== 'undefined') window.PROVADIA_I18N_FX = i18nFx;
