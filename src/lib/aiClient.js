/**
 * Gemini ve Groq ucun ortaq JSON cagirisi.
 *
 * Modeller bezen "aptal" davranir: markdown blokunda cavab verir, izahat elave
 * edir, JSON-u yarimciq buraxir. Buna qarsi:
 *   1) Her iki provayderde RESMI JSON rejimi acilir (responseMimeType /
 *      response_format) - model artiq mecburen duzgun JSON qaytarir.
 *   2) Yene de zibil gelerse `parseJsonLoose` onu temizleyir.
 *   3) Temperature asagi tutulur - uydurma azalir.
 */
import { requireApiKey, getGeminiModel, getGroqModel } from './apiKeys';

/**
 * Dile cevrile bilen xeta yaradir.
 * `message` ehtiyat metndir (dil sistemi olmayan yerde gorunur),
 * `acar` ise sozluk acaridir.
 */
function aiXeta(acar, evez, ehtiyat) {
  const x = new Error(ehtiyat || acar);
  x.acar = acar;
  x.evez = evez;
  return x;
}

/** Xetani istifadeciye gostermek ucun dile cevirir. */
export function aiXetaMetni(err, t) {
  if (err?.acar && typeof t === 'function') return t(err.acar, err.evez);
  return err?.message || '';
}

/** Model markdown/izahat elave etse bele JSON-u cixarir. */
export function parseJsonLoose(text) {
  if (!text) throw aiXeta('ai.err.empty', null, 'Model boş cavab qaytardı.');

  let s = String(text).trim();
  s = s.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '').trim();

  try { return JSON.parse(s); } catch { /* asagida daha derin cehd */ }

  // Ilk '{' ile son '}' arasini goturup yeniden sina
  const bas = s.indexOf('{');
  const son = s.lastIndexOf('}');
  if (bas >= 0 && son > bas) {
    const kesik = s.slice(bas, son + 1);
    try { return JSON.parse(kesik); } catch { /* davam */ }
    // Sonda artiq vergul kimi kicik xetalar
    try { return JSON.parse(kesik.replace(/,\s*([}\]])/g, '$1')); } catch { /* davam */ }
  }

  throw aiXeta('ai.err.badJson', null, 'Modelin cavabı düzgün JSON deyil.');
}

/* ---------------- Gemini ---------------- */

const GEMINI_KOK = 'https://generativelanguage.googleapis.com/v1beta/models';

/** Gemini xetalarini anlasilan dile cevirir. */
function geminiXetasi(status, detay) {
  const ad = 'Gemini';
  if (/API key not valid|API_KEY_INVALID/i.test(detay) || status === 401 || status === 403) {
    return aiXeta('ai.err.badKey', { provider: ad });
  }
  if (status === 404) return aiXeta('ai.err.noModel', { provider: ad });
  if (status === 429) return aiXeta('ai.err.rateLimit', { provider: ad });
  if (status >= 500) return aiXeta('ai.err.serverDown', { provider: ad });
  return aiXeta('ai.err.generic', { provider: ad, status, detay: detay || '' });
}

/**
 * Gemini-ye bir sorgu gonderir ve METN qaytarir.
 * @param {boolean} json  resmi JSON rejimi acilsinmi
 */
async function geminiSorgu({ system, user, model, temperature, maxTokens, json }) {
  const apiKey = requireApiKey('gemini');
  const m = model || getGeminiModel();

  const qur = (dusunceSiz) => {
    const generationConfig = { temperature, maxOutputTokens: maxTokens };
    if (json) generationConfig.responseMimeType = 'application/json';
    // Dusunce budcesi 0: butun limit CAVABA gedir
    if (dusunceSiz) generationConfig.thinkingConfig = { thinkingBudget: 0 };
    return {
      systemInstruction: system ? { parts: [{ text: system }] } : undefined,
      contents: [{ role: 'user', parts: [{ text: user }] }],
      generationConfig,
    };
  };

  const gonder = (govde) => fetch(`${GEMINI_KOK}/${m}:generateContent?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(govde),
  });

  let res = await gonder(qur(true));

  // Kohne/fərqli modeller thinkingConfig-i tanimaya biler - onsuz bir daha
  if (res.status === 400) res = await gonder(qur(false));

  if (!res.ok) {
    let detay = '';
    try { detay = (await res.json())?.error?.message || ''; } catch { /* bos */ }
    throw geminiXetasi(res.status, detay);
  }

  const data = await res.json();
  const namized = data?.candidates?.[0];
  const metin = namized?.content?.parts?.map((x) => x.text).join('') || '';

  if (!metin.trim()) {
    if (namized?.finishReason === 'MAX_TOKENS') {
      throw aiXeta('ai.err.maxTokens');
    }
    if (namized?.finishReason === 'SAFETY' || namized?.finishReason === 'PROHIBITED_CONTENT') {
      throw aiXeta('ai.err.safety', { provider: 'Gemini' });
    }
    throw aiXeta('ai.err.emptyReply', { provider: 'Gemini' });
  }

  return metin.trim();
}

async function callGemini(opts) {
  return parseJsonLoose(await geminiSorgu({ ...opts, json: true }));
}

/* ---------------- Groq ---------------- */

/**
 * "Dusunen" modeller (gpt-oss, qwen3, deepseek-r1...) oz dusunce zencirini
 * cavabin icine yazir. O metn ya JSON-u pozur, ya da sohbetde "sacma cavab"
 * kimi gorunur - buna gore gizledirik ve her ehtimala qarsi temizleyirik.
 */
const DUSUNEN_MODEL = /gpt-oss|qwen|deepseek-r1|magistral|reasoning|thinking/i;

function fikirTemizle(metin) {
  return String(metin || '')
    // tam <think>...</think> bloklari
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    // baglanmamis <think>: cavab kesilib, qalani dusuncedir - atiriq
    .replace(/<think>[\s\S]*$/i, '')
    // tek qalmis baglayici teq
    .replace(/<\/think>/gi, '')
    .trim();
}

/** Groq xetalarini istifadecinin anlayacagi dile cevirir. */
function groqXetasi(status, detay) {
  const ad = 'Groq';
  if (status === 401 || status === 403) return aiXeta('ai.err.badKey', { provider: ad });
  if (status === 404 || /decommission|does not exist|not found/i.test(detay)) {
    return aiXeta('ai.err.noModel', { provider: ad });
  }
  if (status === 429) return aiXeta('ai.err.rateLimit', { provider: ad });
  if (status >= 500) return aiXeta('ai.err.serverDown', { provider: ad });
  return aiXeta('ai.err.generic', { provider: ad, status, detay: detay || '' });
}

/**
 * Groq-a bir sorgu gonderir ve TEMIZ metn qaytarir.
 * JSON rejimi istenirse Groq mesajlarda "json" sozunu telab edir - yoxdursa
 * ozumuz elave edirik, eks halda 400 qayidir.
 */
async function groqSorgu({ system, user, model, temperature, maxTokens, json }) {
  const apiKey = requireApiKey('groq');
  const m = model || getGroqModel();

  let istifadeciMetni = user;
  if (json && !/json/i.test(`${system || ''} ${user}`)) {
    istifadeciMetni = `${user}\n\nCavabı yalnız JSON obyekti kimi qaytar.`;
  }

  const govde = {
    model: m,
    messages: [
      ...(system ? [{ role: 'system', content: system }] : []),
      { role: 'user', content: istifadeciMetni },
    ],
    temperature,
    max_completion_tokens: maxTokens,
  };
  if (json) govde.response_format = { type: 'json_object' };
  if (DUSUNEN_MODEL.test(m)) govde.reasoning_format = 'hidden';

  const gonder = (g) => fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(g),
  });

  let res = await gonder(govde);

  // Bezi modeller reasoning_format-i desteklemir - onsuz bir defe de sinayiriq
  if (res.status === 400 && govde.reasoning_format) {
    delete govde.reasoning_format;
    res = await gonder(govde);
  }

  if (!res.ok) {
    let detay = '';
    try { detay = (await res.json())?.error?.message || ''; } catch { /* bos */ }
    throw groqXetasi(res.status, detay);
  }

  const data = await res.json();
  const secim = data?.choices?.[0];
  let metin = fikirTemizle(secim?.message?.content);

  // Dusunen model butun cavabi reasoning sahesine yazibsa oradan gotururuk
  if (!metin) metin = fikirTemizle(secim?.message?.reasoning);

  if (secim?.finish_reason === 'length') {
    // Yarimciq JSON parse xetasi verirdi - sebebi acic deyilir
    throw aiXeta('ai.err.truncated');
  }

  if (!metin) {
    throw aiXeta('ai.err.emptyReply', { provider: 'Groq' });
  }

  return metin;
}

async function callGroq({ system, user, model, temperature, maxTokens }) {
  return parseJsonLoose(await groqSorgu({ system, user, model, temperature, maxTokens, json: true }));
}

/**
 * Secilen provayderle JSON cavab alir.
 * @param {'gemini'|'groq'} provider
 */
export async function askForJson(provider, { system, user, model, temperature = 0.7, maxTokens = 2048 }) {
  const opts = { system, user, model, temperature, maxTokens };
  return provider === 'groq' ? callGroq(opts) : callGemini(opts);
}

/* ============================================================
   MODEL SIYAHILARI - canli olarak provayderden cekilir.
   Sabit siyahi saxlamaq sürdürülebilir deyil: Groq modelleri tez-tez
   ləğv edir ("model has been decommissioned"). Buna gore hemise API-den
   sorusuruq, alinmasa asagidaki ehtiyat siyahiya duşürük.
   ============================================================ */

/** Ehtiyat siyahilar - API cavab vermese islenir. */
export const YEDEK_MODELLER = {
  groq: [
    { id: 'openai/gpt-oss-120b', ad: 'GPT-OSS 120B', aciq: 'En güçlü, önerilen' },
    { id: 'openai/gpt-oss-20b',  ad: 'GPT-OSS 20B',  aciq: 'Hızlı ve dengeli' },
  ],
  gemini: [
    { id: 'gemini-3.6-flash',      ad: 'Gemini 3.6 Flash',      aciq: 'Denge - önerilen' },
    { id: 'gemini-3.7-flash',      ad: 'Gemini 3.7 Flash',      aciq: 'En yetenekli' },
    { id: 'gemini-3.5-flash-lite', ad: 'Gemini 3.5 Flash-Lite', aciq: 'En hızlı' },
  ],
};

/** Model id-sini oxunakli ada cevirir: "openai/gpt-oss-120b" -> "GPT-OSS 120B" */
function modelAdi(id) {
  const son = id.includes('/') ? id.split('/').pop() : id;
  return son
    .replace(/-/g, ' ')
    .replace(/\b(gpt|oss|llm)\b/gi, (m) => m.toUpperCase())
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .replace(/(\d+)\s*b\b/gi, '$1B');
}

async function fetchGroqModels(apiKey) {
  const r = await fetch('https://api.groq.com/openai/v1/models', {
    headers: { Authorization: `Bearer ${apiKey}` },
  });
  if (!r.ok) throw new Error(`Groq model siyahisi alinmadi (${r.status})`);
  const { data } = await r.json();

  return (data || [])
    .filter((m) => m.active !== false)
    // sesli/goruntulu ve mühafize modelleri hekaye ucun lazim deyil
    .filter((m) => !/whisper|tts|guard|safeguard|vision|embed/i.test(m.id))
    .map((m) => ({ id: m.id, ad: modelAdi(m.id), aciq: m.context_window ? `${Math.round(m.context_window / 1000)}K bağlam` : '' }))
    .sort((a, b) => a.ad.localeCompare(b.ad));
}

async function fetchGeminiModels(apiKey) {
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}&pageSize=100`);
  if (!r.ok) throw new Error(`Gemini model siyahisi alinmadi (${r.status})`);
  const { models } = await r.json();

  return (models || [])
    .filter((m) => m.supportedGenerationMethods?.includes('generateContent'))
    .map((m) => m.name.replace(/^models\//, ''))
    .filter((id) => /^gemini/.test(id))
    .filter((id) => !/embedding|aqa|vision|image|tts|live/i.test(id))
    .map((id) => ({ id, ad: modelAdi(id), aciq: '' }))
    .sort((a, b) => b.id.localeCompare(a.id));   // yeni versiyalar yuxarida
}

/**
 * Provayderin hazirda destekledigi modelleri qaytarir.
 * Xeta olsa ehtiyat siyahi qayidir - istifadeci hec vaxt bos siyahi gormur.
 * @returns {Promise<{models: Array, canli: boolean, xeta?: string}>}
 */
export async function listModels(provider) {
  try {
    const apiKey = requireApiKey(provider === 'groq' ? 'groq' : 'gemini');
    const models = provider === 'groq'
      ? await fetchGroqModels(apiKey)
      : await fetchGeminiModels(apiKey);
    if (!models.length) throw new Error('Siyahi bos geldi');
    return { models, canli: true };
  } catch (e) {
    return { models: YEDEK_MODELLER[provider] || [], canli: false, xeta: e.message };
  }
}

/* ============================================================
   DUZ METN CAGIRISI
   Kicik modeller uzun tebii metni JSON icine yazanda tez-tez pozur
   (qacislar, sətir kecidleri, Azerbaycan herfleri). Sohbet ucun JSON
   mecburiyyeti xeta menbeyidir - buna gore burada model sərbəst yazir.
   ============================================================ */

async function callGeminiText(opts) {
  return geminiSorgu({ ...opts, json: false });
}

async function callGroqText({ system, user, model, temperature, maxTokens }) {
  return groqSorgu({ system, user, model, temperature, maxTokens, json: false });
}

/** Serbest metn cavabi alir (sohbet ucun). */
export async function askForText(provider, { system, user, model, temperature = 0.6, maxTokens = 1400 }) {
  const opts = { system, user, model, temperature, maxTokens };
  return provider === 'groq' ? callGroqText(opts) : callGeminiText(opts);
}

/* ============================================================
   MODEL KEYFIYYET TEXMINI
   API zeka reytinqi vermir. Model adindaki parametr sayindan ve taninmis
   ailelerden texmin edirik ki istifadeci hansinin daha guclu oldugunu gorsun.
   ============================================================ */

const KEYFIYYET_XERITESI = [
  // [naxis, zeka(1-5), suret(1-5), qeyd acari]
  [/gpt-oss-120b/i,        5, 3, 'ai.note.strongest'],
  [/gpt-oss-20b/i,         3, 5, 'ai.note.fast'],
  [/qwen3\.?6-27b|qwen3-32b/i, 4, 4, 'ai.note.strongFast'],
  [/gemini-3\.7/i,         5, 3, 'ai.note.mostCapable'],
  [/gemini-3\.6/i,         4, 4, 'ai.note.balanced'],
  [/gemini-3\.5.*lite|flash-lite/i, 2, 5, 'ai.note.fastest'],
  [/gemini-3\.5/i,         3, 4, 'ai.note.base'],
  [/70b|72b|405b/i,        5, 2, 'ai.note.big'],
  [/3[02]b|27b/i,          4, 4, ''],
  [/[89]b|7b|mini|small/i, 2, 5, 'ai.note.light'],
];

/**
 * Model ucun zeka/suret texmini qaytarir.
 * qeydAcari dil sozluyunun acaridir (bos ola biler).
 * @returns {{zeka:number, suret:number, qeydAcari:string}}
 */
export function modelKeyfiyyeti(id = '') {
  for (const [naxis, zeka, suret, qeydAcari] of KEYFIYYET_XERITESI) {
    if (naxis.test(id)) return { zeka, suret, qeydAcari };
  }
  return { zeka: 3, suret: 3, qeydAcari: '' };
}

