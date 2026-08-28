import { useState, useEffect, useMemo } from 'react';
import {
  Sparkles, BookOpen, ChevronDown, Settings2, RefreshCw, Volume2,
  ClipboardCopy, Languages, Loader2, Cpu,
} from 'lucide-react';
import { askForJson, listModels, aiXetaMetni } from '../lib/aiClient';
import { isiOxu, isiYaz, isiIzle } from '../lib/aiTasks';
import { getApiKey } from '../lib/apiKeys';
import {
  sistemMesaji, buildStoryPrompt, pickWords,
  SEVIYYELER, TURLER, UZUNLUQLAR, REJIMLER,
} from '../utils/storyPrompt';
import { shuffle } from '../utils/shuffle';
import { copyText } from '../utils/clipboard';
import { speakGerman } from '../utils/speech';
import { useToast } from './Toast';
import { useDil } from '../i18n';
import './DailyStory.css';

const AYAR_ANAHTARI = 'storyConfig';

/* provider/model burada YOXDUR - onlar merkezi AI is ayarindadir (aiTasks). */
const VARSAYILAN = {
  tercumeDili: '',        // bos = arayuz dili (uygun deyilse Ingilis)
  level: 'B1',
  genre: 'daily',
  length: 'medium',
  mode: 'AUTO',
  wordCount: 8,
  showTranslation: true,
  glossary: true,
};

function ayarlariOxu() {
  try {
    const s = JSON.parse(localStorage.getItem(AYAR_ANAHTARI) || '{}');
    return { ...VARSAYILAN, ...s };
  } catch { return { ...VARSAYILAN }; }
}

/* Tercumenin yazila bileceyi diller. Almanca YOXDUR - Almanca metnin
   tercumesi yene Almanca ola bilmez; onun yerine Ingilis dili var. */
const TERCUME_DILLERI = [
  { id: 'tr', ad: 'Türkçe', qisa: 'TR' },
  { id: 'az', ad: 'Azərbaycanca', qisa: 'AZ' },
  { id: 'en', ad: 'English', qisa: 'EN' },
];
const TERCUME_ID = TERCUME_DILLERI.map((d) => d.id);

export default function DailyStory({ words }) {
  const { t, dil } = useDil();
  const { notify } = useToast();

  const [cfg, setCfg] = useState(ayarlariOxu);

  /* Tercume dili: yaddasda kecerli deyer varsa o, yoxsa arayuz dili,
     arayuz Almancadirsa Ingilis dili */
  const tercumeDili = TERCUME_ID.includes(cfg.tercumeDili)
    ? cfg.tercumeDili
    : (TERCUME_ID.includes(dil) ? dil : 'en');
  const tercumeAdi = TERCUME_DILLERI.find((d) => d.id === tercumeDili)?.ad || 'English';
  /* Provayder ve model artiq BURADA saxlanmir - Ayarlardaki "Günün hekayəsi"
     secimi ile eynidir. Panel yalniz onu gosterir/deyisdirir. */
  const [aiSecim, setAiSecim] = useState(() => isiOxu('story'));
  useEffect(() => isiIzle('story', setAiSecim), []);

  const aiDeyis = (yeni) => {
    const tam = { ...aiSecim, ...yeni };
    setAiSecim(tam);
    isiYaz('story', tam);
  };
  const [acilis, setAcilis] = useState(false);       // ayar paneli
  const [story, setStory] = useState(null);
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [terceme, setTerceme] = useState(false);
  const [modeller, setModeller] = useState([]);
  const [modelDurumu, setModelDurumu] = useState(null);   // {canli, xeta}

  useEffect(() => { localStorage.setItem(AYAR_ANAHTARI, JSON.stringify(cfg)); }, [cfg]);

  const yenile = (yeni) => setCfg((c) => ({ ...c, ...yeni }));

  /* Model siyahisi provayderden CANLI gelir - Groq modelleri tez-tez deyisir,
     sabit siyahi saxlasaq "model does not exist" xetasi verir. */
  useEffect(() => {
    let qalxdi = true;
    setModeller([]);
    setModelDurumu(null);
    listModels(aiSecim.provider).then((n) => {
      if (!qalxdi) return;
      setModeller(n.models);
      setModelDurumu({ canli: n.canli, xeta: n.xeta });
      // Secili model artiq movcud deyilse ilkine kec
      // Secili model artiq movcud deyilse siyahinin ilkine keçirik
      if (n.models.length && aiSecim.model && !n.models.some((m) => m.id === aiSecim.model)) {
        aiDeyis({ model: n.models[0].id });
      }
    });
    return () => { qalxdi = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aiSecim.provider]);

  /* Secilen rejimde nece soz var - dugmeni bloklamaq ucun */
  const hovuz = useMemo(() => pickWords(words || [], cfg.mode), [words, cfg.mode]);
  const azdir = hovuz.length < 3;

  const acarVar = aiSecim.provider === 'groq' ? !!getApiKey('groq') : !!getApiKey('gemini');

  /* ---------------- Hekaye qurma ---------------- */
  const generateStory = async () => {
    if (azdir) {
      notify(t('ds.tooFew'), 'warning');
      return;
    }

    setLoading(true);
    setStory(null);

    const secilen = shuffle(hovuz).slice(0, cfg.wordCount);

    try {
      const cavab = await askForJson(aiSecim.provider, {
        system: sistemMesaji(tercumeAdi),
        user: buildStoryPrompt({
          words: secilen,
          level: cfg.level,
          genre: cfg.genre,
          length: cfg.length,
          withGlossary: cfg.glossary,
          tercumeDili: tercumeAdi,
          t,
        }),
        model: secilenModelId || undefined,
        temperature: 0.75,
        maxTokens: 2600,
      });

      if (!cavab?.story) throw new Error(t('ds.noStory'));

      setStory({
        ...cavab,
        hedefSozler: secilen,
        provider: aiSecim.provider,
        level: cfg.level,
      });
      setExpanded(true);
      setTerceme(cfg.showTranslation);
    } catch (err) {
      console.error('Hekaye xetasi:', err);
      notify(t('ds.failed', { err: aiXetaMetni(err, t) }), 'error', 6000);
    } finally {
      setLoading(false);
    }
  };

  /* Hekayede hedef sozleri isaretle */
  const vurgula = (metin) => {
    if (!story?.hedefSozler?.length) return metin;

    /* Feillerin cekimli halini de tutmaq ucun sonluqlari kirpiriq:
       "gehen" -> "geh" (geht, gehe, gehst...), "Fenster" oldugu kimi qalir.
       Kok en azi 3 herf olur ki yanlis eslesme olmasin. */
    const kokAl = (w) => {
      const t = w.replace(/(en|st|et|e|n)$/i, '');
      return t.length >= 3 ? t : w;
    };

    const koklar = story.hedefSozler
      .map((w) => w.word)
      .filter(Boolean)
      .map(kokAl)
      .sort((a, b) => b.length - a.length)
      .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));

    if (!koklar.length) return metin;

    // Kokden sonra 4-e qeder cekim herfi gele biler
    const re = new RegExp(`\\b(${koklar.join('|')})(\\w{0,4})\\b`, 'gi');

    return metin.split('\n').map((abzas, i) => {
      const parcalar = [];
      let son = 0;
      let m;
      while ((m = re.exec(abzas)) !== null) {
        if (m.index > son) parcalar.push(abzas.slice(son, m.index));
        parcalar.push(<mark className="ds-hit" key={`${i}-${m.index}`}>{m[0]}</mark>);
        son = m.index + m[0].length;
      }
      if (son < abzas.length) parcalar.push(abzas.slice(son));
      return <p key={i}>{parcalar.length ? parcalar : abzas}</p>;
    });
  };

  const dinle = async () => {
    if (!story?.story) return;
    const { usul, xeta } = await speakGerman(story.story.slice(0, 900));
    if (usul === 'sistem' && xeta) {
      notify(t('ds.voiceFailed', { err: xeta.message }), 'warning', 5000);
    }
  };

  const kopyala = async () => {
    if (!story) return;
    const metin = `${story.title}\n\n${story.story}${terceme && story.translation ? `\n\n---\n${story.translation}` : ''}`;
    const ok = await copyText(metin);
    notify(ok ? t('ds.copied') : t('ds.copyFail'), ok ? 'success' : 'error');
  };

  const secilenModelId = aiSecim.model || modeller[0]?.id || '';

  return (
    <section className="ds">
      {/* ---------- Basliq ---------- */}
      <div className="ds-head">
        <div className="ds-head-text">
          <h3 className="ds-title"><BookOpen size={16} /> {t('ds.title')}</h3>
          <p className="ds-sub">{t('ds.sub')}</p>
        </div>

        <div className="ds-head-actions">
          <button
            className={`ds-icon-btn ${acilis ? 'is-on' : ''}`}
            onClick={() => setAcilis((v) => !v)}
            title={t('ds.settings')}
          >
            <Settings2 size={16} />
          </button>
          <button className="ds-generate" onClick={generateStory} disabled={loading || azdir || !acarVar}>
            {loading ? <Loader2 size={15} className="ds-spin" /> : <Sparkles size={15} />}
            {loading ? t('ds.writing') : story ? t('ds.recreate') : t('ds.create')}
          </button>
        </div>
      </div>

      {/* ---------- Xeberdarliqlar ---------- */}
      {!acarVar && (
        <p className="ds-warn">
          {t('ds.noKey', { provider: aiSecim.provider === 'groq' ? 'Groq' : 'Gemini' })}
        </p>
      )}
      {acarVar && azdir && (
        <p className="ds-warn">Bu modda yeterli kelime yok (en az 3 gerekli, {hovuz.length} var).</p>
      )}

      {/* ---------- Ayar paneli ---------- */}
      {acilis && (
        <div className="ds-panel">
          <div className="ds-field">
            <span className="ds-label">{t('ds.field.level')}</span>
            <div className="ds-chips">
              {SEVIYYELER.map((s) => (
                <button key={s.id} className={`ds-chip ${cfg.level === s.id ? 'is-on' : ''}`}
                  onClick={() => yenile({ level: s.id })} title={t(s.adAcari)}>
                  {s.id}
                </button>
              ))}
            </div>
          </div>

          <div className="ds-field">
            <span className="ds-label"><Languages size={12} /> {t('ds.field.transLang')}</span>
            <div className="ds-chips">
              {TERCUME_DILLERI.map((d) => (
                <button
                  key={d.id}
                  className={`ds-chip ${tercumeDili === d.id ? 'is-on' : ''}`}
                  onClick={() => yenile({ tercumeDili: d.id })}
                  title={d.ad}
                >
                  {d.qisa}
                </button>
              ))}
            </div>
            <span className="ds-model-note">{t('ds.transLang.note')}</span>
          </div>

          <div className="ds-field">
            <span className="ds-label">{t('ds.field.genre')}</span>
            <div className="ds-chips">
              {TURLER.map((tur) => (
                <button key={tur.id} className={`ds-chip ${cfg.genre === tur.id ? 'is-on' : ''}`}
                  onClick={() => yenile({ genre: tur.id })}>
                  {t(tur.adAcari)}
                </button>
              ))}
            </div>
          </div>

          <div className="ds-field">
            <span className="ds-label">{t('ds.field.length')}</span>
            <div className="ds-chips">
              {UZUNLUQLAR.map((u) => (
                <button key={u.id} className={`ds-chip ${cfg.length === u.id ? 'is-on' : ''}`}
                  onClick={() => yenile({ length: u.id })} title={t('ds.length.desc', { n: u.soz })}>
                  {t(u.adAcari)}
                </button>
              ))}
            </div>
          </div>

          <div className="ds-field">
            <span className="ds-label">{t('ds.field.mode')}</span>
            <div className="ds-chips">
              {REJIMLER.map((r) => (
                <button key={r.id} className={`ds-chip ${cfg.mode === r.id ? 'is-on' : ''}`}
                  onClick={() => yenile({ mode: r.id })} title={t(r.izahAcari)}>
                  {t(r.adAcari)}
                </button>
              ))}
            </div>
          </div>

          <div className="ds-field">
            <span className="ds-label">{t('ds.field.count')}</span>
            <div className="ds-chips">
              {[5, 8, 12, 16].map((n) => (
                <button key={n} className={`ds-chip ${cfg.wordCount === n ? 'is-on' : ''}`}
                  onClick={() => yenile({ wordCount: n })}>
                  {n}
                </button>
              ))}
            </div>
          </div>

          <div className="ds-field">
            <span className="ds-label"><Cpu size={12} /> {t('ds.field.ai')}</span>
            <div className="ds-chips">
              <button className={`ds-chip ${aiSecim.provider === 'gemini' ? 'is-on' : ''}`}
                onClick={() => aiDeyis({ provider: 'gemini', model: '' })}>Gemini</button>
              <button className={`ds-chip ${aiSecim.provider === 'groq' ? 'is-on' : ''}`}
                onClick={() => aiDeyis({ provider: 'groq', model: '' })}>Groq</button>
            </div>
            {modelDurumu && !modelDurumu.canli && (
              <span className="ds-model-note">{t('ds.modelNote')}</span>
            )}
            <div className="ds-chips ds-models">
              {modeller.length === 0 && <span className="ds-model-note">{t('ds.modelLoading')}</span>}
              {modeller.map((m) => (
                <button key={m.id}
                  className={`ds-chip ds-chip-model ${secilenModelId === m.id ? 'is-on' : ''}`}
                  onClick={() => aiDeyis({ model: m.id })}
                  title={m.aciq}>
                  {m.ad}
                </button>
              ))}
            </div>
          </div>

          <div className="ds-toggles">
            <label className="ds-toggle">
              <input type="checkbox" checked={cfg.showTranslation}
                onChange={(e) => yenile({ showTranslation: e.target.checked })} />
              <span>{t('ds.showTranslation')}</span>
            </label>
            <label className="ds-toggle">
              <input type="checkbox" checked={cfg.glossary}
                onChange={(e) => yenile({ glossary: e.target.checked })} />
              <span>{t('ds.glossary')}</span>
            </label>
          </div>
        </div>
      )}

      {/* ---------- Hekaye ---------- */}
      {loading && (
        <div className="ds-loading">
          <span className="ds-loading-bar" />
          <span className="ds-loading-bar" />
          <span className="ds-loading-bar short" />
          <p>{cfg.level} seviyesinde hikâye yazılıyor...</p>
        </div>
      )}

      {story && !loading && (
        <article className={`ds-story ${expanded ? '' : 'is-collapsed'}`}>
          <header className="ds-story-head">
            <h4 className="ds-story-title">{story.title}</h4>
            <div className="ds-tags">
              <span className="ds-tag">{story.level}</span>
              <span className="ds-tag">{story.provider === 'groq' ? 'Groq' : 'Gemini'}</span>
            </div>
          </header>

          <div className="ds-text">{vurgula(story.story)}</div>

          {terceme && story.translation && (
            <div className="ds-translation">
              {story.translation.split('\n').map((p, i) => <p key={i}>{p}</p>)}
            </div>
          )}

          {story.glossary?.length > 0 && (
            <div className="ds-glossary">
              <span className="ds-label">{t('ds.glossaryTitle')}</span>
              <ul>
                {story.glossary.map((g, i) => (
                  <li key={i}><b>{g.word}</b> — {g.meaning}</li>
                ))}
              </ul>
            </div>
          )}

          {story.usedWords?.length > 0 && (
            <p className="ds-used">
              {t('ds.usedWords')} {story.usedWords.join(', ')}
            </p>
          )}

          <div className="ds-story-foot">
            <button className="ds-mini" onClick={() => setTerceme((v) => !v)}>
              <Languages size={14} /> {terceme ? t('ds.hideTranslation') : t('ds.viewTranslation')}
            </button>
            <button className="ds-mini" onClick={dinle}><Volume2 size={14} /> {t('ds.listen')}</button>
            <button className="ds-mini" onClick={kopyala}><ClipboardCopy size={14} /> {t('ds.copy')}</button>
            <button className="ds-mini" onClick={generateStory}><RefreshCw size={14} /> {t('ds.regenerate')}</button>
          </div>

          {!expanded && <button className="ds-expand" onClick={() => setExpanded(true)}>
            <ChevronDown size={15} /> {t('ds.readMore')}
          </button>}
        </article>
      )}
    </section>
  );
}
