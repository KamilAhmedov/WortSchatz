/**
 * Yapay zeka islerinin TEK merkezden idare olunmasi.
 *
 * Evvel her ekran oz ayarini ayri yerde saxlayirdi:
 *   - soz elave etme  -> hemise Gemini (secim yox idi)
 *   - gunun hekayesi  -> storyCfg.provider / geminiModel / groqModel
 *   - mesq rejimi     -> once Groq, alinmasa Gemini (secim yox idi)
 *   - sohbet asistani -> assistantProvider / assistantModel_<provayder>
 * Nəticədə istifadeci hansi isin hansi modelle isledidiyini bilmirdi.
 *
 * Indi her is ucun bir "provayder + model" cutu var, hamisi Ayarlardan
 * idare olunur, hər hansı provayder hər hansı işə təyin edilə bilər.
 */

import { getApiKey } from './apiKeys';

/** Idare olunan isler. Ad/izah acarlari dil sozluyundedir. */
export const AI_ISLERI = [
  { id: 'addWord',  adAcari: 'ai.task.addWord',  izahAcari: 'ai.task.addWord.desc' },
  { id: 'story',    adAcari: 'ai.task.story',    izahAcari: 'ai.task.story.desc' },
  { id: 'practice', adAcari: 'ai.task.practice', izahAcari: 'ai.task.practice.desc' },
  { id: 'chat',     adAcari: 'ai.task.chat',     izahAcari: 'ai.task.chat.desc' },
];

export const PROVAYDERLER = [
  { id: 'gemini', ad: 'Gemini', servis: 'gemini' },
  { id: 'groq',   ad: 'Groq',   servis: 'groq' },
];

const ID_LER = AI_ISLERI.map((i) => i.id);
const acar = (is) => `aiTask_${is}`;

/* Model bos qalarsa provayderin oz ilkin modeli islenir (aiClient hell edir). */
const VARSAYILAN = {
  addWord:  { provider: 'gemini', model: '' },
  story:    { provider: 'gemini', model: '' },
  practice: { provider: 'gemini', model: '' },
  chat:     { provider: 'gemini', model: '' },
};

/* ============================================================
   KOHNE AYARLARIN KOCURULMESI
   Istifadecinin evvelki secimleri itmesin deye bir defe kocurulur.
   ============================================================ */
function kohneleriKocur() {
  try {
    if (localStorage.getItem('aiTasksKocuruldu') === '1') return;

    const yaz = (is, provider, model) => {
      if (localStorage.getItem(acar(is))) return;          // artiq var
      if (!provider) return;
      localStorage.setItem(acar(is), JSON.stringify({ provider, model: model || '' }));
    };

    /* Sohbet asistani */
    const sohbetProv = localStorage.getItem('assistantProvider');
    if (sohbetProv) {
      yaz('chat', sohbetProv, localStorage.getItem(`assistantModel_${sohbetProv}`));
    }

    /* Gunun hekayesi */
    try {
      const st = JSON.parse(localStorage.getItem('storyCfg') || '{}');
      if (st.provider) {
        yaz('story', st.provider, st.provider === 'groq' ? st.groqModel : st.geminiModel);
      }
    } catch { /* pozuq JSON - burax */ }

    /* Soz elave etme hemise Gemini idi, mesq hemise Groq */
    yaz('addWord', 'gemini', localStorage.getItem('geminiModel'));
    yaz('practice', 'groq', localStorage.getItem('groqModel'));

    localStorage.setItem('aiTasksKocuruldu', '1');
  } catch { /* localStorage baglidir - varsayilanlarla davam */ }
}

kohneleriKocur();

/* ============================================================
   OXU / YAZ
   ============================================================ */

/** Bir isin SECILMIS ayari (acar olub-olmamasina baxmadan). */
export function isiOxu(is) {
  const varsayilan = VARSAYILAN[is] || VARSAYILAN.chat;
  try {
    const xam = localStorage.getItem(acar(is));
    if (!xam) return { ...varsayilan };
    const d = JSON.parse(xam);
    const provider = PROVAYDERLER.some((p) => p.id === d.provider) ? d.provider : varsayilan.provider;
    return { provider, model: typeof d.model === 'string' ? d.model : '' };
  } catch {
    return { ...varsayilan };
  }
}

const HADISE = 'ai-task-changed';

/** Isin ayarini yazir ve deyisikliyi dinleyenlere bildirir. */
export function isiYaz(is, { provider, model }) {
  if (!ID_LER.includes(is)) throw new Error('Bilinmeyen AI isi: ' + is);
  localStorage.setItem(acar(is), JSON.stringify({ provider, model: model || '' }));
  window.dispatchEvent(new CustomEvent(HADISE, { detail: { is } }));
}

/**
 * Isin ayari deyisende cagirilir. Ayarlar sehifesinde secim deyisdirilende
 * acig olan sohbet/hekaye paneli de derhal yenilenir.
 * @returns {() => void} dinlemeni dayandiran funksiya
 */
export function isiIzle(is, geriCagir) {
  const dinleyici = (ev) => { if (ev.detail?.is === is) geriCagir(isiOxu(is)); };
  window.addEventListener(HADISE, dinleyici);
  return () => window.removeEventListener(HADISE, dinleyici);
}

/**
 * Isin ISLEK ayari: secilen provayderin acari yoxdursa, acari olan
 * diger provaydere kecirik ki, funksiya tamamile dayanmasin.
 * @returns {{provider:string, model:string, evezlendi:boolean}}
 */
export function isiIslet(is) {
  const secim = isiOxu(is);
  if (getApiKey(secim.provider)) return { ...secim, evezlendi: false };

  const evez = PROVAYDERLER.find((p) => getApiKey(p.servis));
  if (!evez) return { ...secim, evezlendi: false };   // hec bir acar yoxdur

  // Basqa provaydere kecdik - onun oz modeli islensin (bos = ilkin)
  return { provider: evez.id, model: '', evezlendi: true };
}

/** Hansi provayderlerin acari var. */
export function acarliProvayderler() {
  return PROVAYDERLER.filter((p) => getApiKey(p.servis)).map((p) => p.id);
}
