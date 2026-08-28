/**
 * Yapay zeka servis anahtarlarinin merkezi yonetimi.
 *
 * Anahtarlar KOD ICINE veya .env icine yazilmaz; kullanici kendi anahtarini
 * Ayarlar ekranindan girer ve yalnizca kendi tarayicisinda (localStorage) saklanir.
 * Boylece uygulama paketi (ve GitHub surumu) hicbir gizli anahtar tasimaz.
 */

export const API_SERVICES = {
  groq: {
    storageKey: 'groqApiKey',           // eski surumle uyumlu
    label: 'Groq',
    purpose: 'Yapay Zeka Praktikasi və Söhbət Asistanı',
    link: 'https://console.groq.com/keys',
    placeholder: 'gsk_...',
  },
  gemini: {
    storageKey: 'geminiApiKey',
    label: 'Google Gemini',
    purpose: 'Yeni söz əlavə edərkən avtomatik doldurma və Günlük Hekayə',
    link: 'https://aistudio.google.com/app/apikey',
    placeholder: 'AIza...',
  },
  elevenlabs: {
    storageKey: 'elevenLabsApiKey',
    label: 'ElevenLabs',
    purpose: 'Təkrar kartlarında təbii səsli oxuma (boş buraxsanız sistem səsi işlənir)',
    link: 'https://elevenlabs.io/app/settings/api-keys',
    placeholder: 'sk_...',
  },
  cerebras: {
    storageKey: 'cerebrasApiKey',
    label: 'Cerebras',
    purpose: 'Günlük Hekayə üçün ehtiyat model',
    link: 'https://cloud.cerebras.ai',
    placeholder: 'csk-...',
  },
};

export const GROQ_MODEL_KEY = 'groqModel';
export const GEMINI_MODEL_KEY = 'geminiModel';
export const DEFAULT_GEMINI_MODEL = 'gemini-3.6-flash';

/**
 * Secilebilir Gemini modelleri (yeni sozluk doldurma ve Gunluk Hekaye icin).
 * Google pulsuz limitleri artiq acik elan etmir - hansinin limiti size uygun
 * geldiyini AI Studio panelinden izleyerek secin.
 */
export const GEMINI_MODELS = [
  {
    id: 'gemini-3.6-flash',
    name: 'Gemini 3.6 Flash',
    desc: 'Sürət və keyfiyyət balansı. Gündəlik işlər üçün tövsiyə olunan seçim.',
    speed: 'Sürətli',
    intelligence: 'Yüksək',
  },
  {
    id: 'gemini-3.7-flash',
    name: 'Gemini 3.7 Flash',
    desc: 'Ən bacarıqlı Flash modeli. Çətin qrammatika izahları üçün ən dəqiqi, limiti daha tez dolur.',
    speed: 'Orta',
    intelligence: 'Çox Yüksək',
  },
  {
    id: 'gemini-3.5-flash-lite',
    name: 'Gemini 3.5 Flash-Lite',
    desc: 'Ən sürətli və ən ucuz. Limitə çatmaq istəmirsinizsə uyğundur, cavab keyfiyyəti bir az aşağıdır.',
    speed: 'Çox Sürətli',
    intelligence: 'Orta',
  },
];
/* DIQQET: Groq modelleri vaxtasiri legv edir. Kohne varsayilan
   (llama-3.3-70b-versatile) artiq yoxdur - model bos qalanda 404 verirdi. */
export const DEFAULT_GROQ_MODEL = 'openai/gpt-oss-120b';

/* ============================================================
   TEHLUKESIZ YADDAS
   Gizli rejimde ve ya sayt verileri bloklananda localStorage ATIR.
   Qorumasiz cagiris butun tetbiqi cokdururdu - hamisi burdan kecir.
   ============================================================ */
function yaddasOxu(acar) {
  try { return localStorage.getItem(acar); } catch { return null; }
}

function yaddasYaz(acar, deyer) {
  try { localStorage.setItem(acar, deyer); return true; } catch { return false; }
}

function yaddasSil(acar) {
  try { localStorage.removeItem(acar); } catch { /* onemli deyil */ }
}

/** Anahtari okur; yoksa bos string doner. */
export const getApiKey = (service) => {
  const cfg = API_SERVICES[service];
  if (!cfg) throw new Error('Bilinmeyen servis: ' + service);
  return (yaddasOxu(cfg.storageKey) || '').trim();
};

export const setApiKey = (service, value) => {
  const cfg = API_SERVICES[service];
  if (!cfg) throw new Error('Bilinmeyen servis: ' + service);
  const v = (value || '').trim();
  if (v) yaddasYaz(cfg.storageKey, v);
  else yaddasSil(cfg.storageKey);
};

export const getGroqModel = () => yaddasOxu(GROQ_MODEL_KEY) || DEFAULT_GROQ_MODEL;
export const setGroqModel = (m) => yaddasYaz(GROQ_MODEL_KEY, m);

export const getGeminiModel = () => yaddasOxu(GEMINI_MODEL_KEY) || DEFAULT_GEMINI_MODEL;
export const setGeminiModel = (m) => yaddasYaz(GEMINI_MODEL_KEY, m);

/** Anahtar yoksa kullaniciya Ayarlar'i isaret eden anlasilir bir hata firlatir. */
export const requireApiKey = (service) => {
  const key = getApiKey(service);
  if (!key) {
    // Metn gosterilende dile cevrilir (aiXetaMetni)
    const x = new Error(API_SERVICES[service].label + ' API açarı təyin edilməyib.');
    x.acar = 'ai.err.noKey';
    x.evez = { provider: API_SERVICES[service].label };
    throw x;
  }
  return key;
};
