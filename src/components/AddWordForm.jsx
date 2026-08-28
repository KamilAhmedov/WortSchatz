import { useState, useRef, useEffect, useMemo } from 'react';
import { addWord } from '../lib/db';
import { askForJson, aiXetaMetni } from '../lib/aiClient';
import { isiIslet } from '../lib/aiTasks';
import { useWords } from '../lib/store';
import { useToast } from './Toast';
import { useDil } from '../i18n';
import { Sparkles, Plus, RotateCcw, Check, Loader2 } from 'lucide-react';
import './AddWordForm.css';

const INITIAL_SRS_STATE = { repetition: 0, interval: 1, easeFactor: 2.5 };

const CATEGORIES = ['Genel', 'Seyahat', 'Yiyecek/İçecek', 'Fiiller', 'Sıfatlar',
  'Zaman/Mekan', 'Meslekler', 'Aile/İnsanlar', 'Vücut/Sağlık', 'Ev/Eşyalar'];

const ARTICLES = ['none', 'der', 'die', 'das'];

/* Menanin yazila bileceyi diller.
   DIQQET: bu siyahi tetbiq dilleri ile EYNI DEYIL - Almanca sozun menasini
   yene Almanca yazmaq menasizdir, onun yerine Ingilis dili verilir. */
const MENA_DILLERI = [
  { id: 'tr', ad: 'Türkçe', qisa: 'TR' },
  { id: 'az', ad: 'Azərbaycanca', qisa: 'AZ' },
  { id: 'en', ad: 'English', qisa: 'EN' },
];

const MENA_ID_LERI = MENA_DILLERI.map((d) => d.id);

export default function AddWordForm() {
  const { t, dil } = useDil();

  /* Menanin hansi dilde yazilacagi - tetbiq dilinden AYRIDIR.
     Arayuzu Almanca isledib menalari Turkce saxlamaq olar. */
  const [menaDili, setMenaDili] = useState(() => {
    const yaddas = localStorage.getItem('addMeaningLang');
    if (MENA_ID_LERI.includes(yaddas)) return yaddas;
    // Arayuz dili uygundursa onu goturuk; Almanca ise Ingilis dilinə düşürük
    return MENA_ID_LERI.includes(dil) ? dil : 'en';
  });
  useEffect(() => { localStorage.setItem('addMeaningLang', menaDili); }, [menaDili]);
  const { notify, confirm } = useToast();
  const { words } = useWords();
  const wordRef = useRef(null);

  const [word, setWord] = useState('');
  const [article, setArticle] = useState('none');
  const [translation, setTranslation] = useState('');
  const [sentence, setSentence] = useState('');
  const [grammarInfo, setGrammarInfo] = useState('');
  const [categories, setCategories] = useState(['Genel']);

  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiFilled, setAiFilled] = useState(false);   // AI doldurdu isaretcisi
  const [loading, setLoading] = useState(false);
  const [sonEklenen, setSonEklenen] = useState(null);

  useEffect(() => { wordRef.current?.focus(); }, []);

  /* Tekrar soz yoxlanisi ucun xerite: kicik herflerle soz -> movcud qeyd.
     1000+ sozde her yazilisda siyahini gezmek evezine bir defe qururuq. */
  const movcudSozler = useMemo(() => {
    const x = new Map();
    for (const w of words) {
      const acar = (w.word || '').trim().toLowerCase();
      if (acar && !x.has(acar)) x.set(acar, w);
    }
    return x;
  }, [words]);

  const temizle = () => {
    setWord(''); setArticle('none'); setTranslation('');
    setSentence(''); setGrammarInfo(''); setCategories(['Genel']);
    setAiFilled(false);
    wordRef.current?.focus();
  };

  const toggleCategory = (tag) => {
    setCategories((prev) => {
      if (prev.includes(tag)) {
        const kalan = prev.filter((c) => c !== tag);
        return kalan.length ? kalan : ['Genel'];   // en azi bir etiket qalsin
      }
      return [...prev, tag];
    });
  };

  /* ---------------- Yapay zeka ile doldurma ---------------- */
  const handleAiAutoFill = async () => {
    if (!word.trim()) {
      notify(t('add.ai.needWord'), 'warning');
      wordRef.current?.focus();
      return;
    }

    setIsAiLoading(true);
    try {
      // Meno YALNIZ secilen mena dilinde isteyirik
      const hedefDil = MENA_DILLERI.find((d) => d.id === menaDili)?.ad || 'English';

      const prompt = `Sen ana dili Almanca olan bir kelime uzmanısın. Kullanıcı sana bir Almanca kelime verecek. Sen de ona şu bilgileri JSON objesi olarak döneceksin.
Kelime: "${word}"
JSON Formatı:
{
  "article": "der" | "die" | "das" | "none",
  "translation": "${hedefDil} dilinde anlam(lar) - aşağıdaki kurallara göre",
  "sentence": "Kelimenin geçtiği Almanca örnek cümle.",
  "grammarInfo": "KISA ve dolu gramer notu - aşağıdaki kurallara göre",
  "category": "Şu listeden en uygunu: ${CATEGORIES.join(', ')}"
}

translation kuralları:
- Anlamları MUTLAKA ${hedefDil} dilinde yaz.
- İLK SIRADA kelimenin esas / en çok kullanılan anlamı gelsin.
- Kelimenin gerçekten farklı ve yaygın başka anlamları varsa onları da ekle,
  virgülle ayır. Örnek: "yatmaq, uzanmaq, yerləşmək"
- En fazla 4 anlam yaz. Zorlama: tek anlamı varsa sadece onu yaz.
- Yakın eş anlamlıları tekrar etme, sadece gerçekten ayrı anlamları ver.

grammarInfo kuralları (tek satır, kısa tut, gereksiz açıklama yazma):
- İsimse: çoğul halini yaz. Örnek: "Plural: die Häuser" (çoğulu yoksa "Plural: -")
- Fiilse: Partizip II ve yardımcı fiili yaz, düzensizse Präteritum'u da ekle.
  Örnek: "Partizip II: gegangen (sein) · Präteritum: ging"
- Sıfat/zarfsa: düzensiz karşılaştırma varsa yaz. Örnek: "gut → besser → am besten"
- Bunlara EK OLARAK, o kelimeyle ilgili gerçekten bilinmesi gereken önemli bir
  gramer kuralı varsa " · " ile ayırıp çok kısa ekle. Örnekler:
  ayrılabilir fiil ("trennbar"), hangi edatı aldığı ("warten auf + Akk."),
  hangi hali istediği ("helfen + Dativ"), yalnız çoğul kullanıldığı ("nur Plural").
- Böyle özel bir kural yoksa fazladan bir şey YAZMA, sadece temel bilgiyi ver.`;

      // Ortaq qat: JSON rejimi, zibilli cavabin temizlenmesi, anlasilan xetalar
      // Hansi provayder/model - Ayarlardaki "Söz əlavə etmə" secimi
      const { provider, model } = isiIslet('addWord');
      const aiData = await askForJson(provider, {
        user: prompt,
        model: model || undefined,
        temperature: 0.2,
        maxTokens: 1400,   // artiqlamasi ile - cavab kesilmesin
      });

      if (['der', 'die', 'das', 'none'].includes(aiData.article)) setArticle(aiData.article);
      if (aiData.translation) setTranslation(aiData.translation);
      if (aiData.sentence) setSentence(aiData.sentence);
      if (aiData.grammarInfo) setGrammarInfo(aiData.grammarInfo);
      if (aiData.category && CATEGORIES.includes(aiData.category)) setCategories([aiData.category]);

      setAiFilled(true);
      notify(t('add.ai.done'), 'success');
    } catch (err) {
      console.error('AI doldurma xetasi:', err);
      notify(t('add.ai.fail', { err: aiXetaMetni(err, t) }), 'error');
    } finally {
      setIsAiLoading(false);
    }
  };

  /* ---------------- Kaydetme ---------------- */
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!word.trim() || !translation.trim()) {
      notify(t('add.required'), 'warning');
      return;
    }

    /* Eyni soz artiq varsa xeberdarliq edirik - evvel sessizce ikinci nusxe
       yaranirdi ve tekrar siyahisinda iki defe cixirdi. */
    const tekrar = movcudSozler.get(word.trim().toLowerCase());
    if (tekrar) {
      const davam = await confirm({
        title: t('add.dup.title'),
        message: t('add.dup.message', { word: tekrar.word, translation: tekrar.translation }),
        confirmText: t('add.dup.button'),
      });
      if (!davam) return;
    }

    setLoading(true);
    try {
      await addWord({
        word: word.trim(),
        article,
        translation: translation.trim(),
        sentence: sentence.trim(),
        grammarInfo: grammarInfo.trim(),
        category: categories,
        ...INITIAL_SRS_STATE,
        nextReview: new Date().toISOString(),
        difficultyLevel: 0,
        mistakes: 0,
      });

      setSonEklenen({ word: word.trim(), article, translation: translation.trim() });
      notify(t('add.saved', { word: word.trim() }), 'success');
      temizle();
    } catch (error) {
      console.error('Soz elave edilmedi:', error);
      notify(t('add.saveFail', { err: error.message }), 'error');
    } finally {
      setLoading(false);
    }
  };

  /* Ctrl+Enter ile saxla */
  const onKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') handleSubmit(e);
  };

  const doluAlanSayisi = [word, translation, sentence, grammarInfo].filter((v) => v.trim()).length;

  // Mena dili deyisende kohne doldurma artiq kohne dilde qalir - qeydi goturuk
  useEffect(() => { setAiFilled(false); }, [menaDili]);

  return (
    <div className="aw">
      <div className="aw-head">
        <div>
          <h2 className="aw-title">{t('add.title')}</h2>
          <p className="aw-sub">{t('add.sub')}</p>
        </div>
        {doluAlanSayisi > 0 && (
          <button type="button" className="aw-btn aw-btn-ghost" onClick={temizle}>
            <RotateCcw size={15} /> {t('add.clear')}
          </button>
        )}
      </div>

      <form className="aw-form" onSubmit={handleSubmit} onKeyDown={onKeyDown} noValidate>

        {/* ---------- 1. Kelime + AI ---------- */}
        <div className="aw-step">
          <div className="aw-step-no">1</div>
          <div className="aw-step-body">
            <label className="aw-field">
              <span className="aw-label">{t('add.word.label')} <b>*</b></span>
              <div className="aw-word-row">
                <input
                  ref={wordRef}
                  type="text"
                  value={word}
                  onChange={(e) => { setWord(e.target.value); setAiFilled(false); }}
                  placeholder={t('add.word.placeholder')}
                  autoComplete="off"
                  spellCheck="false"
                  required
                />
                <button
                  type="button"
                  className={`aw-ai ${isAiLoading ? 'is-busy' : ''}`}
                  onClick={handleAiAutoFill}
                  disabled={isAiLoading || !word.trim()}
                  title={t('add.ai.title')}
                >
                  {isAiLoading ? <Loader2 size={16} className="aw-spin" /> : <Sparkles size={16} />}
                  <span>{isAiLoading ? t('add.ai.busy') : t('add.ai.button')}</span>
                </button>
              </div>
            </label>

            {aiFilled && (
              <p className="aw-ai-note"><Check size={13} /> {t('add.ai.note')}</p>
            )}
          </div>
        </div>

        {/* ---------- 2. Anlam ve artikel ---------- */}
        <div className="aw-step">
          <div className="aw-step-no">2</div>
          <div className="aw-step-body">
            <div className="aw-grid">
              <label className="aw-field">
                <span className="aw-label">
                  {t('add.translation.label')} <b>*</b>
                  {/* Mena hansi dilde yazilsin - AI da bunu isledir */}
                  <span className="aw-lang" title={t('add.meaningLang')}>
                    {MENA_DILLERI.map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        className={menaDili === d.id ? 'is-on' : ''}
                        onClick={() => setMenaDili(d.id)}
                        title={d.ad}
                      >
                        {d.qisa}
                      </button>
                    ))}
                  </span>
                </span>
                <input
                  type="text"
                  value={translation}
                  onChange={(e) => setTranslation(e.target.value)}
                  placeholder={t('add.translation.placeholder')}
                  autoComplete="off"
                  required
                />
              </label>

              <div className="aw-field">
                <span className="aw-label">{t('add.article.label')}</span>
                <div className="aw-articles">
                  {ARTICLES.map((a) => (
                    <button
                      key={a}
                      type="button"
                      className={`aw-art ${a} ${article === a ? 'is-on' : ''}`}
                      onClick={() => setArticle(a)}
                    >
                      {a === 'none' ? t('add.article.none') : a}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ---------- 3. Detaylar ---------- */}
        <div className="aw-step">
          <div className="aw-step-no">3</div>
          <div className="aw-step-body">
            <span className="aw-step-title">{t('add.details.title')} <em>{t('add.details.optional')}</em></span>

            <label className="aw-field">
              <span className="aw-label">{t('add.sentence.label')}</span>
              <input
                type="text"
                value={sentence}
                onChange={(e) => setSentence(e.target.value)}
                placeholder={t('add.sentence.placeholder')}
                autoComplete="off"
              />
            </label>

            <label className="aw-field">
              <span className="aw-label">{t('add.grammar.label')}</span>
              <input
                type="text"
                value={grammarInfo}
                onChange={(e) => setGrammarInfo(e.target.value)}
                placeholder={t('add.grammar.placeholder')}
                autoComplete="off"
              />
            </label>

            <div className="aw-field">
              <span className="aw-label">{t('add.tags.label')}</span>
              <div className="aw-tags">
                {CATEGORIES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    className={`aw-tag ${categories.includes(c) ? 'is-on' : ''}`}
                    onClick={() => toggleCategory(c)}
                  >
                    {t(`cat.${c}`)}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ---------- Kaydet ---------- */}
        <div className="aw-foot">
          <span className="aw-hint">
            {t('add.hint')}
            <kbd>Ctrl</kbd>+<kbd>Enter</kbd>
          </span>
          <button type="submit" className="aw-btn aw-btn-primary" disabled={loading}>
            {loading ? <Loader2 size={16} className="aw-spin" /> : <Plus size={16} />}
            {loading ? t('add.saving') : t('add.save')}
          </button>
        </div>
      </form>

      {sonEklenen && (
        <div className="aw-last">
          <Check size={15} />
          <span>
            {t('add.last')} <strong>
              {sonEklenen.article !== 'none' ? `${sonEklenen.article} ` : ''}{sonEklenen.word}
            </strong> — {sonEklenen.translation}
          </span>
        </div>
      )}
    </div>
  );
}
