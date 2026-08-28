/**
 * Almanca sesli oxuma.
 *
 * Once ElevenLabs (tebii ses) sinanir; alinmasa sistemin oz sesine kecilir.
 * Xetalar udulmur - cagiran teref sebebi oyrenib istifadeciye deye bilsin.
 */
import { getApiKey } from '../lib/apiKeys';

const VARSAYILAN_SES = 'EXAVITQu4vr4xnSDxMaL';   // Sarah

/** ElevenLabs xetasini anlasilan turkce mesaja cevirir. */
function xetaMesaji(status, govde) {
  if (status === 401) return 'API açarı geçersiz veya süresi dolmuş.';
  if (status === 403) return 'Bu açarın seslendirme izni yok.';
  if (status === 422) return 'İstek reddedildi (metin veya ses ayarı uygun değil).';
  if (status === 429) return 'ElevenLabs kotanız dolmuş. Yeni ay başında sıfırlanır.';
  if (status >= 500) return 'ElevenLabs sunucusunda sorun var, sonra tekrar deneyin.';
  return govde || `ElevenLabs hatası (${status}).`;
}

/** Hesabin isledebildiyi ilk qadin sesini tapir; tapmasa varsayilani qaytarir. */
async function sesSec(apiKey) {
  try {
    const r = await fetch('https://api.elevenlabs.io/v1/voices', { headers: { 'xi-api-key': apiKey } });
    if (!r.ok) return VARSAYILAN_SES;
    const { voices } = await r.json();
    if (!voices?.length) return VARSAYILAN_SES;
    const qadin = voices.find((v) => v.labels?.gender === 'female');
    return (qadin || voices[0]).voice_id;
  } catch {
    return VARSAYILAN_SES;
  }
}

/**
 * ElevenLabs ile oxuyur.
 * @returns {Promise<void>} ugurlu olsa sesi calir, olmasa XETA atir.
 */
export async function speakWithElevenLabs(text) {
  const apiKey = getApiKey('elevenlabs');
  if (!apiKey) {
    const e = new Error('ElevenLabs API açarı girilmemiş.');
    e.kod = 'ACAR_YOX';
    throw e;
  }

  const voiceId = await sesSec(apiKey);

  let response;
  try {
    response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
      method: 'POST',
      headers: { 'xi-api-key': apiKey, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
      body: JSON.stringify({
        text,
        model_id: 'eleven_multilingual_v2',
        voice_settings: { stability: 0.5, similarity_boost: 0.75 },
      }),
    });
  } catch (agXetasi) {
    // fetch-in ozu patlayibsa: internet yoxdur ve ya CORS bloklayib
    const e = new Error('ElevenLabs sunucusuna bağlanılamadı (internet veya tarayıcı engeli).');
    e.kod = 'AG';
    e.cause = agXetasi;
    throw e;
  }

  if (!response.ok) {
    let detay = '';
    try {
      const j = await response.json();
      detay = j?.detail?.message || j?.detail?.status || '';
    } catch { /* govde bos ola biler */ }
    const e = new Error(xetaMesaji(response.status, detay));
    e.kod = 'API';
    e.status = response.status;
    throw e;
  }

  const url = URL.createObjectURL(await response.blob());
  const audio = new Audio(url);
  try {
    await audio.play();
  } catch (calmaXetasi) {
    URL.revokeObjectURL(url);
    const e = new Error('Tarayıcı sesi çalmayı engelledi.');
    e.kod = 'CALMA';
    e.cause = calmaXetasi;
    throw e;
  }
  audio.addEventListener('ended', () => URL.revokeObjectURL(url), { once: true });
}

/** Sistemin oz almanca sesi (ehtiyat). */
export function speakWithSystem(text) {
  if (!('speechSynthesis' in window)) return false;
  const u = new SpeechSynthesisUtterance(text);
  const voices = window.speechSynthesis.getVoices();
  u.voice = voices.find((v) => v.lang?.includes('de') && /female|frau|anna|katja/i.test(v.name))
    || voices.find((v) => v.lang?.includes('de'))
    || null;
  u.lang = 'de-DE';
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(u);
  return true;
}

/**
 * Tekrar kartinda islenen esas funksiya.
 * ElevenLabs alinmasa sessizce sistem sesine kecir, amma sebebi qaytarir ki
 * cagiran teref lazim olsa istifadeciye bir defe bildirsin.
 * @returns {Promise<{ususl:'elevenlabs'|'sistem', xeta?:Error}>}
 */
export async function speakGerman(text) {
  try {
    await speakWithElevenLabs(text);
    return { usul: 'elevenlabs' };
  } catch (xeta) {
    speakWithSystem(text);
    return { usul: 'sistem', xeta };
  }
}
