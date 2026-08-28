import { useState, useRef, useEffect, useLayoutEffect } from 'react';
import {
  MessageCircle, X, Send, Sparkles, Check, Loader2, RotateCcw, Plus, Cpu,
  MoreHorizontal, Maximize2, Minimize2,
} from 'lucide-react';
import { askForText, listModels, modelKeyfiyyeti, aiXetaMetni } from '../lib/aiClient';
import { getApiKey } from '../lib/apiKeys';
import { isiOxu, isiYaz, isiIzle } from '../lib/aiTasks';
import { addWord } from '../lib/db';
import { useWords } from '../lib/store';
import {
  asistanSistem, buildContext, HIZLI_ISLER, hizliIsMesaji, parseAssistantReply,
} from '../utils/assistantPrompt';
import { useToast } from './Toast';
import { useDil, DILLER } from '../i18n';
import './FloatingChat.css';

const KATEQORIYALAR = ['Genel', 'Seyahat', 'Yiyecek/İçecek', 'Fiiller', 'Sıfatlar',
  'Zaman/Mekan', 'Meslekler', 'Aile/İnsanlar', 'Vücut/Sağlık', 'Ev/Eşyalar'];

/* Nece dugme gorunecek - ekranda olculur (dile gore deyisir) */
const EN_AZ_GORUNEN = 1;

/* Salamlama dile gore qurulur */
const salam = (t) => ({ role: 'assistant', content: t('chat.greeting') });

export default function FloatingChat() {
  const { notify } = useToast();
  const { t, dil } = useDil();
  const { words } = useWords();

  const [isOpen, setIsOpen] = useState(false);
  const [genis, setGenis] = useState(() => localStorage.getItem('assistantWide') === '1');
  /* Asistanin CAVAB DILI - tetbiq dilinden ASILI DEYIL.
     Arayuz Almanca ola biler, amma izahlari Turkce istemek olar.
     Almanca numuneler/meşqler her halda Almanca qalir. */
  const [cavabDili, setCavabDili] = useState(
    () => localStorage.getItem('assistantReplyLang') || dil,
  );
  useEffect(() => { localStorage.setItem('assistantReplyLang', cavabDili); }, [cavabDili]);

  const [messages, setMessages] = useState(() => [salam(t)]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [gozlenen, setGozlenen] = useState(null);
  const [dahaCox, setDahaCox] = useState(false);

  /* Provayder ve model ARTIQ burada saxlanmir: Ayarlardaki "Söhbət asistanı"
     secimi ile eyni yerdedir, iki terefli sinxrondur. */
  const [{ provider, model }, setAiSecim] = useState(() => isiOxu('chat'));
  const [modelSecimi, setModelSecimi] = useState(false);
  const [modeller, setModeller] = useState([]);

  const sonRef = useRef(null);
  const inputRef = useRef(null);
  const quickRef = useRef(null);
  const olcuRef = useRef(null);

  /* Etiketlerin uzunlugu dile gore deyisir (Almanca sozler uzundur).
     Sabit say evezine hemin anda nece dugmenin sigdigini olcuruk. */
  const [gorunenSay, setGorunenSay] = useState(3);

  useLayoutEffect(() => {
    const hesabla = () => {
      const qab = quickRef.current;
      const olcu = olcuRef.current;
      if (!qab || !olcu) return;

      const stil = getComputedStyle(qab);
      const bosluq = parseFloat(stil.columnGap || stil.gap) || 5;
      const ic = qab.clientWidth
        - parseFloat(stil.paddingLeft || 0)
        - parseFloat(stil.paddingRight || 0);

      const uzvler = [...olcu.children];
      if (uzvler.length < 2 || ic <= 0) return;

      const dahaCoxEni = uzvler[uzvler.length - 1].offsetWidth;
      let say = 0;
      let toplam = dahaCoxEni;   // "Daha cox" ucun yer hemise ayrilir

      for (let i = 0; i < uzvler.length - 1; i += 1) {
        const w = uzvler[i].offsetWidth;
        if (toplam + bosluq + w > ic) break;
        toplam += bosluq + w;
        say += 1;
      }
      setGorunenSay(Math.max(EN_AZ_GORUNEN, say));
    };

    hesabla();
    const izleyici = new ResizeObserver(hesabla);
    if (quickRef.current) izleyici.observe(quickRef.current);
    // sriftler gec yuklense olcu deyise biler
    document.fonts?.ready?.then(hesabla).catch(() => {});
    return () => izleyici.disconnect();
  }, [dil, isOpen, genis]);

  useEffect(() => { if (isOpen) sonRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, isOpen]);
  useEffect(() => { if (isOpen) inputRef.current?.focus(); }, [isOpen, gozlenen]);
  useEffect(() => { localStorage.setItem('assistantWide', genis ? '1' : '0'); }, [genis]);

  /* Ayarlar sehifesinde deyisdirilse panel de derhal yenilensin */
  useEffect(() => isiIzle('chat', setAiSecim), []);

  /* Secim state ve yaddasa BIR ADDIMDA yazilir - beleliklə provayder
     deyisen an kohne model yanlis yere yazila bilmir. */
  const secimYaz = (yeni) => {
    setAiSecim((k) => {
      const tam = { ...k, ...yeni };
      isiYaz('chat', tam);
      return tam;
    });
  };

  const modelSec = (id) => secimYaz({ model: id });
  const setProvider = (p) => secimYaz({ provider: p, model: '' });

  /* Mobilde panel tam ekrandir - acilanda arxa sehife tamamen kilidlenir.
     Sehifeni sursduren element <html>-dir, ona gore body-ye overflow vermek
     hec ne etmirdi. Body-ni fixed edib mövqeyi saxlayiriq, baglayanda geri
     qaytaririq ki, istifadeci oxudugu yerden davam etsin. */
  useEffect(() => {
    if (!isOpen || window.innerWidth > 900) return;
    const de = document.documentElement;
    const b = document.body;
    const y = window.scrollY;
    const kohne = { overflow: de.style.overflow, position: b.style.position, top: b.style.top, width: b.style.width };
    de.style.overflow = 'hidden';
    b.style.position = 'fixed';
    b.style.top = -y + 'px';
    b.style.width = '100%';
    return () => {
      de.style.overflow = kohne.overflow;
      b.style.position = kohne.position;
      b.style.top = kohne.top;
      b.style.width = kohne.width;
      window.scrollTo(0, y);
    };
  }, [isOpen]);

  /* Canli model siyahisi + yadda qalan secim */
  useEffect(() => {
    if (!isOpen) return;
    let qalxdi = true;
    listModels(provider).then((n) => {
      if (!qalxdi) return;
      setModeller(n.models);
      // Secilmis model bu provayderde yoxdursa siyahinin ilkine keçirik
      const uygun = n.models.find((m) => m.id === model);
      if (!uygun) modelSec(n.models[0]?.id || '');
    });
    return () => { qalxdi = false; };
    // modelSec her render-de yenilenir, asililiga salsaq dovre yaranar
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [provider, isOpen]);

  const acarVar = !!getApiKey(provider === 'groq' ? 'groq' : 'gemini');
  const mesajEkle = (m) => setMessages((p) => [...p, m]);

  /* ---------------- Modele sorus ---------------- */
  const sorus = async (gorunenMetin, modeleGedenMetin) => {
    if (!acarVar) {
      notify(t('chat.noKey', { provider: provider === 'groq' ? 'Groq' : 'Gemini' }), 'warning');
      return;
    }

    mesajEkle({ role: 'user', content: gorunenMetin });
    setInput('');
    setIsLoading(true);

    const kecmis = messages
      .filter((m) => m.role === 'user' || m.role === 'assistant')
      .slice(-8)
      .map((m) => `${m.role === 'user' ? 'İstifadəçi' : 'Sən'}: ${m.content}`)
      .join('\n');

    const istek = `TƏTBİQ MƏLUMATI (yalnız sənin üçün, istifadəçiyə göstərmə):
${buildContext(words, gorunenMetin)}

${kecmis ? `SÖHBƏTİN ƏVVƏLİ:\n${kecmis}\n\n` : ''}İSTİFADƏÇİNİN MESAJI:
${modeleGedenMetin}`;

    try {
      const cavabDiliAdi = DILLER.find((d) => d.id === cavabDili)?.ad || 'Azərbaycanca';
      const xam = await askForText(provider, {
        system: asistanSistem(cavabDiliAdi),
        user: istek,
        model: model || undefined,
        temperature: 0.6,
        maxTokens: 1400,
      });

      const { reply, action } = parseAssistantReply(xam);
      const metin = reply || (action ? t('chat.card.ready') : t('chat.noAnswer'));
      mesajEkle({ role: 'assistant', content: metin, action });
    } catch (err) {
      console.error('Asistan xetasi:', err);
      mesajEkle({ role: 'assistant', content: aiXetaMetni(err, t), xeta: true });
    } finally {
      setIsLoading(false);
    }
  };

  /* ---------------- Hizli isler ---------------- */
  const hizliIs = (is) => {
    setDahaCox(false);
    if (is.sualAcari) {
      setGozlenen(is);
      mesajEkle({ role: 'assistant', content: t(is.sualAcari) });
      return;
    }
    sorus(t(is.adAcari), hizliIsMesaji(is.id));
  };

  const formGonder = (e) => {
    e.preventDefault();
    const metin = input.trim();
    if (!metin || isLoading) return;

    if (gozlenen) {
      const genisMetin = hizliIsMesaji(gozlenen.id, metin);
      setGozlenen(null);
      sorus(metin, genisMetin);
      return;
    }
    sorus(metin, metin);
  };

  const temizle = () => { setMessages([salam(t)]); setGozlenen(null); };

  const gorunenIsler = HIZLI_ISLER.slice(0, gorunenSay);
  const gizliIsler = HIZLI_ISLER.slice(gorunenSay);
  const secilenKeyfiyyet = modelKeyfiyyeti(model);

  return (
    <>
      <button
        className={`fc-fab ${isOpen ? 'is-open' : ''}`}
        onClick={() => setIsOpen((v) => !v)}
        aria-label={isOpen ? t('chat.close') : t('chat.open')}
      >
        {isOpen ? <X size={20} /> : <MessageCircle size={20} />}
      </button>

      <div className={`fc-panel ${isOpen ? 'is-open' : ''} ${genis ? 'is-wide' : ''}`} role="dialog" aria-hidden={!isOpen}>
        <header className="fc-head">
          <div className="fc-head-title">
            <Sparkles size={15} />
            <span>{t('chat.title')}</span>
            {model && <em className="fc-model-tag">{t(`ai.level.${secilenKeyfiyyet.zeka}`)}</em>}
          </div>
          <div className="fc-head-actions">
            <button className={`fc-icon ${modelSecimi ? 'is-on' : ''}`} onClick={() => setModelSecimi((v) => !v)} title={t('chat.settings')}>
              <Cpu size={15} />
            </button>
            <button className="fc-icon fc-only-desktop" onClick={() => setGenis((v) => !v)} title={genis ? t('chat.narrow') : t('chat.wide')}>
              {genis ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
            </button>
            <button className="fc-icon" onClick={temizle} title={t('chat.clear')}><RotateCcw size={15} /></button>
            <button className="fc-icon" onClick={() => setIsOpen(false)} title={t('chat.close')}><X size={16} /></button>
          </div>
        </header>

        {modelSecimi && (
          <div className="fc-models">
            {/* Cavab dili: tetbiq dilinden ayridir */}
            <div className="fc-set-row">
              <span className="fc-set-label">{t('chat.replyLang')}</span>
              <div className="fc-chips">
                {DILLER.map((d) => (
                  <button
                    key={d.id}
                    className={`fc-chip ${cavabDili === d.id ? 'is-on' : ''}`}
                    onClick={() => setCavabDili(d.id)}
                    title={d.ad}
                  >
                    {d.qisa}
                  </button>
                ))}
              </div>
            </div>
            <p className="fc-note">{t('chat.replyLang.note')}</p>

            <div className="fc-set-row">
              <span className="fc-set-label">{t('set.ai.provider')}</span>
            <div className="fc-chips">
              <button className={`fc-chip ${provider === 'gemini' ? 'is-on' : ''}`}
                onClick={() => setProvider('gemini')}>Gemini</button>
              <button className={`fc-chip ${provider === 'groq' ? 'is-on' : ''}`}
                onClick={() => setProvider('groq')}>Groq</button>
            </div>
            </div>

            <div className="fc-model-list">
              {modeller.length === 0 && <span className="fc-note">{t('set.ai.loading')}</span>}
              {modeller.map((m) => {
                const k = modelKeyfiyyeti(m.id);
                return (
                  <button key={m.id} className={`fc-model ${model === m.id ? 'is-on' : ''}`} onClick={() => modelSec(m.id)}>
                    <span className="fc-model-ad">{m.ad}</span>
                    <span className="fc-model-olcu">
                      <span className="fc-dots" title={`${t('ai.intelligence')}: ${t(`ai.level.${k.zeka}`)}`}>
                        {[1, 2, 3, 4, 5].map((i) => <i key={i} className={i <= k.zeka ? 'on' : ''} />)}
                      </span>
                      {k.qeydAcari && <em>{t(k.qeydAcari)}</em>}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="fc-note">{t('chat.models.note')}</p>
          </div>
        )}

        {!acarVar && (
          <p className="fc-warn">
            {t('chat.noKey', { provider: provider === 'groq' ? 'Groq' : 'Gemini' })}
          </p>
        )}

        <div className="fc-body">
          {messages.map((m, i) => (
            <div key={i} className={`fc-msg fc-${m.role} ${m.xeta ? 'is-error' : ''}`}>
              <div className="fc-bubble">
                {m.content.split('\n').map((s, j) => <p key={j}>{s || ' '}</p>)}
              </div>
              {m.action && (
                <WordCard
                  data={m.action}
                  onDone={(eklendi) => {
                    setMessages((p) => p.map((x, k) => (k === i ? { ...x, action: null } : x)));
                    if (eklendi) mesajEkle({ role: 'assistant', content: t('chat.added', { word: eklendi }) });
                  }}
                />
              )}
            </div>
          ))}

          {isLoading && (
            <div className="fc-msg fc-assistant">
              <div className="fc-bubble fc-typing"><span /><span /><span /></div>
            </div>
          )}
          <div ref={sonRef} />
        </div>

        {/* Olcme setri: gorunmur, yalniz enleri hesablamaq ucundur */}
        <div className="fc-quick-sizer" ref={olcuRef} aria-hidden="true">
          {HIZLI_ISLER.map((is) => (
            <button key={is.id} className="fc-quick-btn" tabIndex={-1}>{t(is.adAcari)}</button>
          ))}
          <button className="fc-quick-btn fc-more" tabIndex={-1}>
            <MoreHorizontal size={14} /> {t('chat.more')}
          </button>
        </div>

        {/* Hizli isler: sigan qeder + "Daha cox" menyusu */}
        <div className="fc-quick" ref={quickRef}>
          {gorunenIsler.map((is) => (
            <button key={is.id} className="fc-quick-btn" onClick={() => hizliIs(is)} disabled={isLoading}>
              {t(is.adAcari)}
            </button>
          ))}

          {gizliIsler.length > 0 && (
          <div className="fc-more-wrap">
            <button
              className={`fc-quick-btn fc-more ${dahaCox ? 'is-on' : ''}`}
              onClick={() => setDahaCox((v) => !v)}
              disabled={isLoading}
            >
              <MoreHorizontal size={14} /> {t('chat.more')}
            </button>

            {dahaCox && (
              <>
                <div className="fc-more-scrim" onClick={() => setDahaCox(false)} />
                <div className="fc-more-menu">
                  {gizliIsler.map((is) => (
                    <button key={is.id} onClick={() => hizliIs(is)}>{t(is.adAcari)}</button>
                  ))}
                </div>
              </>
            )}
          </div>
          )}
        </div>

        <form className="fc-input" onSubmit={formGonder}>
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={gozlenen ? t(gozlenen.sualAcari) : t('chat.input')}
            disabled={isLoading}
          />
          <button type="submit" disabled={isLoading || !input.trim()} aria-label={t('chat.send')}>
            {isLoading ? <Loader2 size={16} className="fc-spin" /> : <Send size={16} />}
          </button>
        </form>
      </div>
    </>
  );
}

/* ================= Söz təsdiq kartı ================= */
function WordCard({ data, onDone }) {
  const { notify } = useToast();
  const { t } = useDil();
  const [form, setForm] = useState({
    word: data.word || '',
    article: data.article || 'none',
    translation: data.translation || '',
    sentence: data.sentence || '',
    grammarInfo: data.grammarInfo || '',
    category: KATEQORIYALAR.includes(data.category) ? data.category : 'Genel',
  });
  const [busy, setBusy] = useState(false);

  const dey = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const elaveEt = async () => {
    if (!form.word.trim() || !form.translation.trim()) {
      notify(t('chat.card.empty'), 'warning');
      return;
    }
    setBusy(true);
    try {
      await addWord({
        word: form.word.trim(),
        article: form.article,
        translation: form.translation.trim(),
        sentence: form.sentence.trim(),
        grammarInfo: form.grammarInfo.trim(),
        category: [form.category],
        repetition: 0, interval: 1, easeFactor: 2.5,
        nextReview: new Date().toISOString(),
        difficultyLevel: 0, mistakes: 0,
      });
      notify(t('chat.card.added', { word: form.word.trim() }), 'success');
      onDone(form.word.trim());
    } catch (e) {
      notify(t('chat.card.failed', { err: e.message }), 'error');
      setBusy(false);
    }
  };

  return (
    <div className="fc-card">
      <div className="fc-card-head">
        <Plus size={14} /> <span>{t('chat.card.title')}</span>
        <em>{t('chat.card.pending')}</em>
      </div>

      <div className="fc-card-grid">
        <label className="fc-f fc-f-art">
          <span>{t('list.edit.article')}</span>
          <select value={form.article} onChange={(e) => dey('article', e.target.value)}>
            <option value="none">{t('list.edit.none')}</option>
            <option value="der">der</option>
            <option value="die">die</option>
            <option value="das">das</option>
          </select>
        </label>
        <label className="fc-f">
          <span>{t('list.col.word')}</span>
          <input value={form.word} onChange={(e) => dey('word', e.target.value)} />
        </label>
        <label className="fc-f fc-f-wide">
          <span>{t('list.col.translation')}</span>
          <input value={form.translation} onChange={(e) => dey('translation', e.target.value)} />
        </label>
        <label className="fc-f fc-f-wide">
          <span>{t('list.edit.sentence')}</span>
          <input value={form.sentence} onChange={(e) => dey('sentence', e.target.value)} />
        </label>
        <label className="fc-f fc-f-wide">
          <span>{t('list.edit.grammar')}</span>
          <input value={form.grammarInfo} onChange={(e) => dey('grammarInfo', e.target.value)} />
        </label>
        <label className="fc-f fc-f-wide">
          <span>{t('list.filter.category')}</span>
          <select value={form.category} onChange={(e) => dey('category', e.target.value)}>
            {KATEQORIYALAR.map((c) => <option key={c} value={c}>{t(`cat.${c}`)}</option>)}
          </select>
        </label>
      </div>

      <div className="fc-card-foot">
        <button className="fc-btn" onClick={() => onDone(null)} disabled={busy}>{t('list.edit.cancel')}</button>
        <button className="fc-btn fc-btn-primary" onClick={elaveEt} disabled={busy}>
          {busy ? <Loader2 size={14} className="fc-spin" /> : <Check size={14} />} {t('chat.card.add')}
        </button>
      </div>
    </div>
  );
}
