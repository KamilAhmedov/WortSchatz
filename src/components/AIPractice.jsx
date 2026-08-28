/**
 * Yapay zeka pratiki: Azerbaycanca cumle verilir, istifadeci Almancaya cevirir.
 *
 * Kohne versiyada butun cumleler BIR sorguda istenirdi. 25-30 sozde cavab
 * cox uzun olur, model limite catib yarimciq kesilirdi ve xam JSON.parse
 * "hata" verirdi. Indi:
 *   - cumleler 5-lik parcalarla alinir (ilk parca gozlenir, qalani arxa fonda),
 *   - butun sorgular aiClient uzerinden gedir (dusunce metni temizlenir,
 *     yarimciq cavab aydin xeta verir, JSON zibili tolerans ile oxunur),
 *   - Groq alinmasa avtomatik Gemini ile yeniden cehd edilir.
 */

import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  CheckCircle2, XCircle, AlertTriangle, ArrowRight, Lightbulb, RefreshCw, Settings,
  ListChecks, Eye, Undo2,
} from 'lucide-react';
import { getApiKey } from '../lib/apiKeys';
import { useDil } from '../i18n';
import { askForJson, aiXetaMetni } from '../lib/aiClient';
import { isiIslet, acarliProvayderler } from '../lib/aiTasks';
import './AIPractice.css';

const PARCA_OLCUSU = 5;

/** Muqayise ucun sozleri sadelesdirir: kicik herf, durgu isareleri atilir. */
function sadeSoz(x) {
  return String(x || '').toLowerCase().replace(/[.,!?;:„“"'()]/g, '').trim();
}

/**
 * Sagirdin cumlesini duzgun cumle ile SOZBESÖZ tutusdurur.
 * Sade LCS (en uzun ortaq ardicilliq) ile eskik/artiq/uygun sozleri tapir.
 * Modele sorgu getmir - ani ve pulsuzdur.
 */
function sozFerqi(sagird, duzgun) {
  const a = String(sagird || '').trim().split(/\s+/).filter(Boolean);
  const b = String(duzgun || '').trim().split(/\s+/).filter(Boolean);

  // LCS cedveli
  const c = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      c[i][j] = sadeSoz(a[i - 1]) === sadeSoz(b[j - 1])
        ? c[i - 1][j - 1] + 1
        : Math.max(c[i - 1][j], c[i][j - 1]);
    }
  }

  // Geriye dogru gedib ferqleri yigiriq
  const netice = [];
  let i = a.length;
  let j = b.length;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && sadeSoz(a[i - 1]) === sadeSoz(b[j - 1])) {
      // Eyni soz - amma boyuk/kicik herf ve ya durgu ferqi ola biler
      netice.unshift({ tip: a[i - 1] === b[j - 1] ? 'ok' : 'yaxin', soz: a[i - 1], duzgun: b[j - 1] });
      i -= 1; j -= 1;
    } else if (j > 0 && (i === 0 || c[i][j - 1] >= c[i - 1][j])) {
      netice.unshift({ tip: 'eskik', soz: b[j - 1] });
      j -= 1;
    } else {
      netice.unshift({ tip: 'artiq', soz: a[i - 1] });
      i -= 1;
    }
  }
  return netice;
}

/**
 * Cumleden avtomatik ipuclar qurur - model ipucu vermese bele islenir.
 * Getdikce daha cox acir: soz sayi -> bas herfler -> ilk sozler.
 */
function avtoIpuclar(cumle, t) {
  const sozler = String(cumle || '').trim().split(/\s+/).filter(Boolean);
  if (!sozler.length) return [];

  const basHerfler = sozler.map((w) => w[0] + '·'.repeat(Math.max(0, w.length - 1))).join(' ');
  const ilk = sozler.slice(0, Math.max(1, Math.ceil(sozler.length / 3))).join(' ');

  return [
    t('ai.p.hint.words', { n: sozler.length }),
    t('ai.p.hint.letters', { letters: basHerfler }),
    t('ai.p.hint.first', { start: ilk + '…' }),
  ];
}

const SISTEM = 'Sən Alman dili müəllimisən. Cavabı yalnız düzgün JSON obyekti kimi qaytarırsan, '
  + 'markdown və izahat yazmırsan.';

/**
 * Once Ayarlarda bu ise teyin edilen provayder, sonra acari olan digerleri.
 * Beleliklə secim gozlenilir, amma o provayder cavab vermese meşq dayanmir.
 */
function provayderSirasi() {
  const { provider } = isiIslet('practice');
  const hamisi = acarliProvayderler();
  return [provider, ...hamisi.filter((x) => x !== provider)]
    .filter((x, i, a) => getApiKey(x) && a.indexOf(x) === i);
}

/** Ayarlarda secilmis model - yalniz teyin edilen provayder ucun keçerlidir. */
function isModeli(provider) {
  const secim = isiIslet('practice');
  return secim.provider === provider ? (secim.model || undefined) : undefined;
}

/**
 * Siyahini provayderlerle sira ile sinayir.
 * Groq tez-tez limit/model xetasi verir - Gemini acari varsa ora kecirik.
 */
async function provayderleSina(provayderler, isle) {
  let sonXeta = null;
  for (const p of provayderler) {
    try {
      return { netice: await isle(p), provider: p };
    } catch (e) {
      sonXeta = e;
    }
  }
  throw sonXeta || new Error('Yapay zəka xidməti əlçatan deyil.');
}

function cumlePrompt(sozler, level) {
  const siyahi = sozler.map((w) => w.word).join(', ');
  return `${level} səviyyəsində alman dili məşqi hazırla.
Bu sözlərin HƏR BİRİ üçün bir cümlə yaz: [${siyahi}].

Yalnız bu JSON obyektini qaytar:
{"sentences":[{
  "sentenceDe":"hədəf sözü işlədən qrammatik cəhətdən qüsursuz alman cümləsi",
  "sentenceAz":"bütün cümlənin təbii Azərbaycan dilinə tərcüməsi",
  "hints":["Azərbaycanca qrammatika ipucu 1","ipucu 2"],
  "words":[{"az":"Mən","de":"Ich"},{"az":"evə","de":"nach Hause"}]
}]}

QAYDALAR:
- "sentenceAz" tam təbii Azərbaycan dilində olsun. Hərfi tərcümə etmə:
  "mir tut der Kopf weh" -> "Mənim başım ağrıyır" (yox: "Mənə başım ağrıyır").
- "words" massivi "sentenceAz" cümləsinin BÜTÜN sözlərini sıra ilə əhatə etməlidir,
  hər biri "sentenceDe" içindəki qarşılığı ilə. Qrammatika 1:1 uyğun gəlməsə də
  məna baxımından uyğunlaşdır (məsələn {"az":"Mənim","de":"mir"}).
- Sözlərin sayı qədər cümlə yaz, artıq-əskik yox.`;
}

/** Modelin qaytardigini hemise massive cevirir. */
function cumleleriCixar(xam) {
  let p = xam;
  if (p && !Array.isArray(p)) {
    if (Array.isArray(p.sentences)) p = p.sentences;
    else p = Object.values(p).find((v) => Array.isArray(v)) || [];
  }
  if (!Array.isArray(p)) return [];
  return p
    .filter((x) => x && typeof x.sentenceDe === 'string' && typeof x.sentenceAz === 'string'
      && x.sentenceDe.trim() && x.sentenceAz.trim())
    .map((x) => ({
      sentenceDe: x.sentenceDe.trim(),
      sentenceAz: x.sentenceAz.trim(),
      hints: Array.isArray(x.hints) ? x.hints.filter((h) => typeof h === 'string') : [],
      words: Array.isArray(x.words)
        ? x.words.filter((w) => w && typeof w.az === 'string' && typeof w.de === 'string')
        : [],
    }));
}

export default function AIPractice({ words, level, onEnd }) {
  const { t } = useDil();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [acarYoxdur, setAcarYoxdur] = useState(false);
  const [arxaYuklenir, setArxaYuklenir] = useState(false);

  const [practiceData, setPracticeData] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  const [userInput, setUserInput] = useState('');
  const [hintIndex, setHintIndex] = useState(0);

  const [evaluating, setEvaluating] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [ferq, setFerq] = useState(null);        // sozbesöz muqayise neticesi
  const [cavabAcildi, setCavabAcildi] = useState(false);

  const [cehd, setCehd] = useState(0);          // yeniden cehd sayaci
  const yasayirRef = useRef(true);

  /* Cumleleri parca-parca yukleyir: ilk parca gorunen kimi oyun baslayir. */
  useEffect(() => {
    yasayirRef.current = true;
    const provayderler = provayderSirasi();

    if (!provayderler.length) {
      setAcarYoxdur(true);
      setLoading(false);
      return undefined;
    }

    const parcalar = [];
    for (let i = 0; i < words.length; i += PARCA_OLCUSU) {
      parcalar.push(words.slice(i, i + PARCA_OLCUSU));
    }

    (async () => {
      setLoading(true);
      setError(null);
      setPracticeData([]);
      setCurrentIndex(0);

      for (let i = 0; i < parcalar.length; i += 1) {
        if (!yasayirRef.current) return;
        try {
          const { netice } = await provayderleSina(provayderler, (p) => askForJson(p, {
            system: SISTEM,
            user: cumlePrompt(parcalar[i], level),
            model: isModeli(p),
            temperature: 0.5,
            maxTokens: 3000,
          }));

          if (!yasayirRef.current) return;
          const temiz = cumleleriCixar(netice);

          if (i === 0 && !temiz.length) {
            setError(t('ai.p.badResult'));
            setLoading(false);
            return;
          }

          setPracticeData((k) => [...k, ...temiz]);
          if (i === 0) { setLoading(false); setArxaYuklenir(parcalar.length > 1); }
        } catch (e) {
          if (!yasayirRef.current) return;
          if (i === 0) {
            setError(aiXetaMetni(e, t));
            setLoading(false);
            return;
          }
          // Sonraki parcalar alinmadi - oyun elde olan cumlelerle davam edir
          console.error('AI praktika: parça alınmadı', e);
          break;
        }
      }
      if (yasayirRef.current) setArxaYuklenir(false);
    })();

    return () => { yasayirRef.current = false; };
    // t asililiga salinmir: dil deyisende butun cumleleri yeniden cekmek
    // lazim deyil - yalniz bir xeta metni ondan istifade edir.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [words, level, cehd]);

  const currentItem = practiceData[currentIndex];

  /* Modelin ipuclari + cumleden avtomatik cixarilanlar.
     Model zeif ipucu verse (ve ya hec vermese) istifadeci ilisib qalmir. */
  const butunIpuclar = useMemo(() => {
    if (!currentItem) return [];
    const modelden = (currentItem.hints || []).map((h) => ({ tip: 'model', metin: h }));
    const avto = avtoIpuclar(currentItem.sentenceDe, t).map((h) => ({ tip: 'auto', metin: h }));
    return [...modelden, ...avto];
  }, [currentItem, t]);

  const handleEvaluate = useCallback(async () => {
    if (!userInput.trim() || !currentItem) return;

    setEvaluating(true);
    setFeedback(null);

    const prompt = `Şagirdin tərcüməsini qiymətləndir.
Azərbaycanca cümlə: "${currentItem.sentenceAz}"
Gözlənilən alman cümləsi: "${currentItem.sentenceDe}"
Şagirdin yazdığı: "${userInput}"

Mənanı dəyişmirsə durğu işarəsi səhvlərini nəzərə alma.
Yalnız bu JSON obyektini qaytar:
{"status":"correct" və ya "partial" və ya "wrong",
 "message":"Azərbaycanca qısa, mehriban izah - səhv varsa niyəsini de",
 "correctVersion":"düzgün alman cümləsi"}`;

    try {
      const { netice } = await provayderleSina(provayderSirasi(), (p) => askForJson(p, {
        system: SISTEM,
        user: prompt,
        model: isModeli(p),
        temperature: 0.1,
        maxTokens: 700,
      }));

      const status = ['correct', 'partial', 'wrong'].includes(netice?.status) ? netice.status : 'partial';
      setFeedback({
        status,
        message: typeof netice?.message === 'string' ? netice.message : '',
        correctVersion: typeof netice?.correctVersion === 'string' ? netice.correctVersion : currentItem.sentenceDe,
      });
    } catch (err) {
      console.error('AI praktika: qiymətləndirmə alınmadı', err);
      // Qiymetlendirme alinmadi - dogru cavabi gosterib davam etmeye imkan veririk
      setFeedback({
        status: 'partial',
        message: t('ai.p.evalFailed', { err: aiXetaMetni(err, t) }),
        correctVersion: currentItem.sentenceDe,
      });
    } finally {
      setEvaluating(false);
    }
  }, [userInput, currentItem, t]);

  const handleNext = () => {
    if (currentIndex < practiceData.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setUserInput('');
      setHintIndex(0);
      setFeedback(null);
      setFerq(null);
      setCavabAcildi(false);
    } else {
      onEnd();
    }
  };

  /* ---------------- Ekranlar ---------------- */

  if (acarYoxdur) {
    return (
      <div className="ai-practice-container">
        <div className="error-card">
          <Settings size={48} color="var(--warning)" />
          <h2>{t('ai.p.noKey.title')}</h2>
          <p>{t('ai.p.noKey.text')}</p>
          <button className="btn-primary" onClick={onEnd}>{t('ai.p.back')}</button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="ai-practice-container">
        <div className="loading-card">
          <RefreshCw className="spinner" size={48} color="var(--info)" />
          <h2>{t('ai.p.loading.title')}</h2>
          <p>{t('ai.p.loading.text', { level })}</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="ai-practice-container">
        <div className="error-card">
          <AlertTriangle size={48} color="var(--danger)" />
          <h2>{t('ai.p.failed.title')}</h2>
          <p>{error}</p>
          <div className="error-actions">
            <button className="btn-primary" onClick={() => setCehd((c) => c + 1)}>
              <RefreshCw size={16} /> {t('ai.p.retry')}
            </button>
            <button className="btn-secondary" onClick={onEnd}>{t('ai.p.goBack')}</button>
          </div>
        </div>
      </div>
    );
  }

  if (!currentItem) {
    return (
      <div className="ai-practice-container">
        <div className="error-card">
          <h2>{t('ai.p.noSentence')}</h2>
          <div className="error-actions">
            <button className="btn-primary" onClick={() => setCehd((c) => c + 1)}>
              <RefreshCw size={16} /> {t('ai.p.retry')}
            </button>
            <button className="btn-secondary" onClick={onEnd}>{t('ai.p.goBack')}</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="ai-practice-container">
      <div className="ai-header">
        <span className="question-counter">
          {t('ai.p.counter', { a: currentIndex + 1, b: practiceData.length })}
          {arxaYuklenir && <em className="ai-loading-more"> · {t('ai.p.loadingMore')}</em>}
        </span>
        <span className="level-badge">{t('ai.p.level', { level })}</span>
      </div>

      <div className="ai-game-card">
        <div className="focus-words">
          {t('ai.p.targetWords')} {(words || []).map((w) => w.word).join(', ')}
        </div>

        <div className="sentence-display">
          {currentItem.words.length > 0 ? (
            <div className="hoverable-sentence">
              {currentItem.words.map((wObj, idx) => (
                <span key={idx} className="hover-word" title={wObj.de}>{wObj.az}</span>
              ))}
            </div>
          ) : (
            <h2>{currentItem.sentenceAz}</h2>
          )}
        </div>

        <div className="hints-section">
          {butunIpuclar.length > 0 && (
            <>
              <button
                className="btn-hint"
                onClick={() => setHintIndex(Math.min(hintIndex + 1, butunIpuclar.length))}
                disabled={hintIndex === butunIpuclar.length}
              >
                <Lightbulb size={18} />
                {t('ai.p.hint')} ({t('ai.p.hint.left', { n: butunIpuclar.length - hintIndex })})
              </button>

              {hintIndex > 0 && (
                <div className="hints-list">
                  {butunIpuclar.slice(0, hintIndex).map((hint, idx) => (
                    <div key={idx} className={`hint-item ${hint.tip === 'auto' ? 'is-auto' : ''}`}>
                      {hint.tip === 'auto' ? '🔍' : '💡'} {hint.metin}
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        <div className="input-section">
          <textarea
            className="german-input"
            placeholder={t('ai.p.placeholder')}
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            disabled={evaluating || feedback !== null}
          />

          {!feedback ? (
            <div className="ai-actions">
              <button
                className="btn-evaluate"
                onClick={handleEvaluate}
                disabled={evaluating || !userInput.trim()}
              >
                {evaluating ? t('ai.p.checking') : t('ai.p.checkAnswer')}
              </button>

              {/* Modele getmeden ani muqayise - pulsuz ve derhal */}
              <button
                className="btn-secondary btn-selfcheck"
                onClick={() => setFerq(sozFerqi(userInput, currentItem.sentenceDe))}
                disabled={!userInput.trim()}
                title={t('ai.p.selfCheck')}
              >
                <ListChecks size={16} /> {t('ai.p.selfCheck')}
              </button>
            </div>
          ) : (
            <div className="ai-actions">
              <button className="btn-next" onClick={handleNext}>
                {currentIndex < practiceData.length - 1 ? t('ai.p.next') : t('ai.p.finish')} <ArrowRight size={18} />
              </button>
              {feedback.status !== 'correct' && (
                <button
                  className="btn-secondary"
                  onClick={() => { setFeedback(null); setFerq(null); setUserInput(''); }}
                >
                  <Undo2 size={16} /> {t('ai.p.tryAgain')}
                </button>
              )}
            </div>
          )}
        </div>

        {/* Sozbesöz muqayise - hansi soz eskik/artiq/sehvdir */}
        {ferq && !feedback && (
          <div className="diff-box">
            <div className="diff-head">
              <ListChecks size={15} /> {t('ai.p.selfCheck.title')}
            </div>
            <div className="diff-words">
              {ferq.map((x, i) => (
                <span key={i} className={`diff-w is-${x.tip}`} title={x.duzgun && x.duzgun !== x.soz ? x.duzgun : undefined}>
                  {x.soz}
                </span>
              ))}
            </div>
            <div className="diff-legend">
              <span className="diff-w is-ok">{t('ai.p.diff.ok')}</span>
              <span className="diff-w is-yaxin">{t('ai.p.diff.wrong')}</span>
              <span className="diff-w is-eskik">{t('ai.p.diff.missing')}</span>
              <span className="diff-w is-artiq">{t('ai.p.diff.extra')}</span>
            </div>
            {!cavabAcildi ? (
              <button className="btn-secondary" onClick={() => setCavabAcildi(true)}>
                <Eye size={15} /> {t('ai.p.showAnswer')}
              </button>
            ) : (
              <p className="diff-answer">{currentItem.sentenceDe}</p>
            )}
          </div>
        )}

        {feedback && (
          <div className={`feedback-box feedback-${feedback.status}`}>
            <div className="feedback-header">
              {feedback.status === 'correct' && <><CheckCircle2 size={24} /> {t('ai.p.correct')}</>}
              {feedback.status === 'partial' && <><AlertTriangle size={24} /> {t('ai.p.partial')}</>}
              {feedback.status === 'wrong' && <><XCircle size={24} /> {t('ai.p.wrong')}</>}
            </div>
            {feedback.message && <p className="feedback-message">{feedback.message}</p>}

            {feedback.status !== 'correct' && (
              <div className="correct-version">
                <strong>{t('ai.p.correctVersion')}</strong> {feedback.correctVersion || currentItem.sentenceDe}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
