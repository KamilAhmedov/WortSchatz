import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Brain, Clock, LayoutGrid, Link2, Bot, Play, RotateCcw, ArrowLeft,
  Check, X, Flame, Trophy, Zap, Target, Sparkles, TrendingUp, Shuffle, History,
} from 'lucide-react';
import { bumpMistakes, bumpDailyStat, fetchHighscores, saveHighscore } from '../lib/db';
import { useWords } from '../lib/store';
import { SkeletonPractice } from './Skeleton';
import { shuffle } from '../utils/shuffle';
import { useToast } from './Toast';
import AIPractice from './AIPractice';
import { useDil } from '../i18n';
import './PracticeMode.css';

/* Oyun rejimleri */
/* Ad ve izah metnleri dil sozluyunden gelir */
const MODES = [
  { id: 'mixed',       Icon: Brain,      renk: 'mixed' },
  { id: 'time_attack', Icon: Clock,      renk: 'time' },
  { id: 'quiz',        Icon: LayoutGrid, renk: 'quiz' },
  { id: 'match',       Icon: Link2,      renk: 'match' },
  { id: 'ai_practice', Icon: Bot,        renk: 'ai' },
];

const SORU_SAYILARI = [10, 15, 20, 25, 30, 35];

const STRATEJILER = [
  { id: 'random',          Icon: Shuffle },
  { id: 'lowest_progress', Icon: TrendingUp },
  { id: 'mistakes',        Icon: Flame },
  { id: 'newest',          Icon: Sparkles },
  { id: 'oldest',          Icon: History },
];

/**
 * Sozun EN SON ne vaxt tekrar edildiyini hesablayir.
 * Bazada belə bir sutun yoxdur, amma SM-2-de nextReview tekrar aninda
 * "indi + interval" kimi yazilir - demeli son baxis = nextReview - interval.
 * Hec tekrar edilmeyibse (repetition 0) elave olundugu tarixi goturuk:
 * cox evvel elave olunub heç toxunulmayan sozler de "kohne" sayilmalidir.
 */
const sonTekrarVaxti = (w) => {
  const nr = w.nextReview ? new Date(w.nextReview).getTime() : NaN;
  if (Number.isFinite(nr) && (w.repetition || 0) > 0) {
    return nr - (w.interval || 0) * 86400000;
  }
  const c = w.createdAt ? new Date(w.createdAt).getTime() : NaN;
  return Number.isFinite(c) ? c : 0;
};

const SEVIYELER = ['A1', 'A2', 'B1', 'B2', 'C1'];

export default function PracticeMode() {
  const { t } = useDil();
  const { notify } = useToast();
  const { words: anbarSozleri, loading: anbarYuklenir } = useWords();

  const [allWordsStore, setAllWordsStore] = useState([]);
  const [words, setWords] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [gamePhase, setGamePhase] = useState('start');
  const [feedback, setFeedback] = useState(null);

  const [currentCombo, setCurrentCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);

  const [activeMode, setActiveMode] = useState('mixed');
  const [showSetup, setShowSetup] = useState(false);
  const [selectedModeType, setSelectedModeType] = useState(null);
  const [setupConfig, setSetupConfig] = useState({ wordCount: 15, strategy: 'random', level: 'B1' });

  const [currentWordMode, setCurrentWordMode] = useState(0);
  const [translationInput, setTranslationInput] = useState('');
  const [quizOptions, setQuizOptions] = useState([]);

  /* Eslestirme */
  const [matchStages, setMatchStages] = useState([]);
  const [currentMatchStage, setCurrentMatchStage] = useState(0);
  const [matchGermanWords, setMatchGermanWords] = useState([]);
  const [matchTurkishWords, setMatchTurkishWords] = useState([]);
  const [selectedGerman, setSelectedGerman] = useState(null);
  const [selectedTurkish, setSelectedTurkish] = useState(null);
  const [matchedPairs, setMatchedPairs] = useState([]);
  const [matchErrorData, setMatchErrorData] = useState({ german: null, turkish: null });
  const [totalMatchedCount, setTotalMatchedCount] = useState(0);

  /* Zamana karsi */
  const [timeLeft, setTimeLeft] = useState(60);
  const [correctCount, setCorrectCount] = useState(0);
  const timerRef = useRef(null);
  const cavabInputRef = useRef(null);
  /* Cavab emal olunarken ikinci klik qebul edilmesin */
  const cavablanirRef = useRef(false);

  /* Sozler paylasilan anbardan; oyun gedərkən siyahi deyismesin */
  useEffect(() => {
    if (gamePhase !== 'playing') setAllWordsStore(anbarSozleri);
  }, [anbarSozleri, gamePhase]);

  useEffect(() => () => { if (timerRef.current) clearInterval(timerRef.current); }, []);

  /* Yazma rejiminde kursor derhal xanaya gelsin */
  useEffect(() => {
    if (gamePhase === 'playing' && currentWordMode === 1) cavabInputRef.current?.focus();
  }, [gamePhase, currentWordMode, currentIndex]);

  const generateQuizOptions = (correctTranslation, allStore) => {
    /* Menaya gore tekleşdiririk: eyni menali iki soz varsa (mes. hər ikisi
       "ev") eyni variant iki defe gorunurdu. Boyuk/kicik herf ve bosluq
       ferqi de eyni sayilir. */
    const gorulen = new Set([(correctTranslation || '').trim().toLowerCase()]);
    const sehvler = [];

    for (const w of shuffle(allStore)) {
      const mena = (w.translation || '').trim();
      const acar = mena.toLowerCase();
      if (!mena || gorulen.has(acar)) continue;
      gorulen.add(acar);
      sehvler.push(mena);
      if (sehvler.length === 3) break;
    }

    setQuizOptions(shuffle([correctTranslation, ...sehvler]));
  };

  const loadMatchStage = (chunk) => {
    setMatchGermanWords(shuffle(chunk.map((w) => ({
      id: w.id, text: w.article !== 'none' ? `${w.article} ${w.word}` : w.word,
    }))));
    setMatchTurkishWords(shuffle(chunk.map((w) => ({ id: w.id, text: w.translation }))));
    setMatchedPairs([]);
    setSelectedGerman(null);
    setSelectedTurkish(null);
    setMatchErrorData({ german: null, turkish: null });
  };

  const handleModeSelect = (mode) => {
    if (allWordsStore.length < 4) {
      notify(t('pr.warn.tooFew'), 'warning');
      return;
    }
    setSelectedModeType(mode);
    if (mode === 'time_attack') executeGameStart(mode, { strategy: 'random', wordCount: 999 });
    else setShowSetup(true);
  };

  const executeGameStart = (mode, config) => {
    // Onceki oyunun sayaci mutleq dayandirilsin
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }

    setActiveMode(mode);
    setGamePhase('playing');
    setScore(0);
    setCurrentIndex(0);
    setCorrectCount(0);
    setCurrentCombo(0);
    setMaxCombo(0);
    setShowSetup(false);
    setTranslationInput('');
    cavablanirRef.current = false;

    let selectedWords = [];

    if (mode === 'time_attack') {
      selectedWords = shuffle(allWordsStore.filter((w) => w.article !== 'none'));
      if (selectedWords.length === 0) {
        notify(t('pr.warn.noArticle'), 'warning');
        setGamePhase('start');
        return;
      }
      setTimeLeft(60);
      // Yeniléyici TEMIZ olmalidir - bitisi asagidaki effekt izleyir
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => (prev <= 1 ? 0 : prev - 1));
      }, 1000);
    } else {
      let pool = [...allWordsStore];

      if (config.strategy === 'mistakes') {
        pool = pool.filter((w) => w.mistakes && w.mistakes > 0).sort((a, b) => b.mistakes - a.mistakes);
        if (pool.length === 0) {
          notify(t('pr.warn.noMistakes'), 'info');
          pool = shuffle([...allWordsStore]);
        }
      } else if (config.strategy === 'lowest_progress') {
        pool = [...pool].sort((a, b) => (a.interval || 0) - (b.interval || 0));
      } else if (config.strategy === 'oldest') {
        // Uzerinden en cox vaxt kecen sozler evvelde
        pool = [...pool].sort((a, b) => sonTekrarVaxti(a) - sonTekrarVaxti(b));
      } else if (config.strategy === 'newest') {
        pool = pool.filter((w) => !w.repetition || w.repetition === 0);
        if (pool.length === 0) {
          notify(t('pr.warn.noNew'), 'info');
          pool = shuffle([...allWordsStore]);
        }
      } else {
        pool = shuffle(pool);
      }

      selectedWords = shuffle(pool.slice(0, config.wordCount));

      if (selectedWords.length === 0) {
        notify(t('pr.warn.noMatch'), 'warning');
        setGamePhase('start');
        return;
      }
    }

    setWords(selectedWords);

    if (mode === 'mixed') {
      setCurrentWordMode(selectedWords[0].article === 'none' ? 1 : (Math.random() > 0.5 ? 0 : 1));
    } else if (mode === 'quiz') {
      generateQuizOptions(selectedWords[0].translation, allWordsStore);
      setCurrentWordMode(2);
    } else if (mode === 'time_attack') {
      setCurrentWordMode(0);
    } else if (mode === 'ai_practice') {
      setCurrentWordMode(5);
    } else if (mode === 'match') {
      setCurrentWordMode(4);
      const chunks = [];
      for (let i = 0; i < selectedWords.length; i += 5) chunks.push(selectedWords.slice(i, i + 5));
      setMatchStages(chunks);
      setCurrentMatchStage(0);
      setTotalMatchedCount(0);
      loadMatchStage(chunks[0]);
    }
  };

  /* Zamana qarsi: vaxt bitdi */
  useEffect(() => {
    if (gamePhase !== 'playing' || activeMode !== 'time_attack') return;
    if (timeLeft > 0) return;
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
    setGamePhase('end');
  }, [timeLeft, gamePhase, activeMode]);

  /* Uygunlasdirma: cari qrup bitdise novbetiye kec.
     Bu ISIN YERI EFFEKTDIR - state yeniléyicisinin icinde olanda
     StrictMode onu iki defe isledir ve merhele iki artirdi. */
  useEffect(() => {
    if (gamePhase !== 'playing' || activeMode !== 'match') return undefined;
    if (!matchGermanWords.length) return undefined;
    if (matchedPairs.length !== matchGermanWords.length) return undefined;

    const vaxt = setTimeout(() => {
      const novbeti = currentMatchStage + 1;
      if (novbeti < matchStages.length) {
        setCurrentMatchStage(novbeti);
        loadMatchStage(matchStages[novbeti]);
      } else {
        setGamePhase('end');
      }
    }, 520);

    return () => clearTimeout(vaxt);
  }, [matchedPairs, matchGermanWords, currentMatchStage, matchStages, gamePhase, activeMode]);

  const handleAnswer = async (isCorrect) => {
    // Emal davam edirse ikinci klik sayilmasin (asagida await var)
    if (cavablanirRef.current) return;
    cavablanirRef.current = true;

    // Geri bildiris DERHAL verilir - dugmeler bununla bloklanir
    setFeedback(isCorrect ? 'correct' : 'wrong');

    const currentWord = words[currentIndex];

    try { await bumpDailyStat({ practice: 1 }); }
    catch (err) { console.error('Daily stats update error:', err); }

    if (isCorrect) {
      setScore((s) => s + 10);
      setCorrectCount((c) => c + 1);
      const newCombo = currentCombo + 1;
      setCurrentCombo(newCombo);
      if (newCombo > maxCombo) setMaxCombo(newCombo);

      if (currentWord.mistakes && currentWord.mistakes > 0) {
        try {
          await bumpMistakes(currentWord.id, -1);
          currentWord.mistakes -= 1;
        } catch (error) { console.error('Error decreasing mistakes:', error); }
      }
    } else {
      setCurrentCombo(0);
      try {
        await bumpMistakes(currentWord.id, 1);
        currentWord.mistakes = (currentWord.mistakes || 0) + 1;
      } catch (error) { console.error('Error updating mistakes:', error); }
    }

    const delay = activeMode === 'time_attack' ? 400 : 1000;

    setTimeout(() => {
      cavablanirRef.current = false;
      setFeedback(null);
      setTranslationInput('');

      if (currentIndex < words.length - 1) {
        const nextWord = words[currentIndex + 1];
        setCurrentIndex((i) => i + 1);
        if (activeMode === 'mixed') {
          setCurrentWordMode(nextWord.article === 'none' ? 1 : (Math.random() > 0.5 ? 0 : 1));
        } else if (activeMode === 'quiz') {
          generateQuizOptions(nextWord.translation, allWordsStore);
        }
      } else {
        setGamePhase('end');
        if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
      }
    }, delay);
  };

  const handleArticleClick = (selectedArticle) => {
    handleAnswer(selectedArticle === words[currentIndex].article);
  };

  const handleTranslationSubmit = (e) => {
    e.preventDefault();
    const w = words[currentIndex];
    const tam = w.article !== 'none' ? `${w.article} ${w.word}`.trim().toLowerCase() : w.word.toLowerCase();
    const giris = translationInput.trim().toLowerCase();
    handleAnswer(giris === tam || giris === w.word.toLowerCase());
  };

  const handleQuizOptionClick = (option) => {
    handleAnswer(option === words[currentIndex].translation);
  };

  const handleMatchSelect = (type, id) => {
    if (matchedPairs.includes(id)) return;
    if (type === 'german') {
      if (selectedGerman === id) { setSelectedGerman(null); return; }
      setSelectedGerman(id);
      if (selectedTurkish) checkMatch(id, selectedTurkish);
    } else {
      if (selectedTurkish === id) { setSelectedTurkish(null); return; }
      setSelectedTurkish(id);
      if (selectedGerman) checkMatch(selectedGerman, id);
    }
  };

  const checkMatch = async (germanId, turkishId) => {
    if (germanId === turkishId) {
      const newCombo = currentCombo + 1;
      setCurrentCombo(newCombo);
      if (newCombo > maxCombo) setMaxCombo(newCombo);
      setTotalMatchedCount((p) => p + 1);
      setScore((p) => p + 10);

      // Yalniz state deyisir - merhele kecidini yuxaridaki effekt gorur
      setMatchedPairs((prev) => (prev.includes(germanId) ? prev : [...prev, germanId]));

      try { await bumpDailyStat({ practice: 1 }); } catch { /* sessiz */ }
      setSelectedGerman(null);
      setSelectedTurkish(null);
    } else {
      setCurrentCombo(0);
      setMatchErrorData({ german: germanId, turkish: turkishId });
      try {
        await bumpMistakes(germanId, 1);
        const badWord = words.find((w) => w.id === germanId);
        if (badWord) badWord.mistakes = (badWord.mistakes || 0) + 1;
      } catch (error) { console.error('Error updating mistake:', error); }
      try { await bumpDailyStat({ practice: 1 }); } catch { /* sessiz */ }

      setTimeout(() => {
        setMatchErrorData({ german: null, turkish: null });
        setSelectedGerman(null);
        setSelectedTurkish(null);
      }, 520);
    }
  };

  /* Rekord yalniz daha yaxsi olanda yazilir */
  useEffect(() => {
    if (gamePhase !== 'end') return;
    (async () => {
      try {
        const data = await fetchHighscores();
        const yeniXal = activeMode === 'time_attack' ? correctCount : score;
        const dahaYaxsiXal = !data[`${activeMode}_score`] || yeniXal > data[`${activeMode}_score`];
        const dahaYaxsiSeri = !data[`${activeMode}_combo`] || maxCombo > data[`${activeMode}_combo`];
        if (dahaYaxsiXal || dahaYaxsiSeri) await saveHighscore(activeMode, yeniXal, maxCombo);
      } catch (e) { console.error('Highscore save error:', e); }
    })();
  }, [gamePhase, activeMode, correctCount, score, maxCombo]);

  const oyunuBitir = useCallback(() => {
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
    setGamePhase('start');
  }, []);

  /* ================= EKRANLAR ================= */

  if (anbarYuklenir) return <SkeletonPractice />;

  /* ---------- Rejim secimi ---------- */
  if (gamePhase === 'start') {
    return (
      <div className="pr">
        <div className="pr-head">
          <h2 className="pr-title">{t('pr.title')}</h2>
          <p className="pr-sub">{t('pr.sub')}</p>
        </div>

        <div className="pr-modes">
          {MODES.map(({ id, Icon, renk }, i) => (
            <button key={id} className={`pr-mode pr-${renk}`} style={{ '--i': i }} onClick={() => handleModeSelect(id)}>
              <span className="pr-mode-icon"><Icon size={20} /></span>
              <span className="pr-mode-name">{t(`pr.mode.${id}`)}</span>
              <span className="pr-mode-desc">{t(`pr.mode.${id}.desc`)}</span>
            </button>
          ))}
        </div>

        {showSetup && (
          <div className="pr-scrim" onClick={() => setShowSetup(false)}>
            <div className="pr-setup" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
              <div className="pr-setup-head">
                <h3>{selectedModeType ? t(`pr.mode.${selectedModeType}`) : ''}</h3>
                <button className="pr-icon-btn" onClick={() => setShowSetup(false)} aria-label={t('pr.setup.close')}><X size={18} /></button>
              </div>

              <div className="pr-field">
                <span className="pr-label">{t('pr.setup.count')}</span>
                <div className="pr-chips">
                  {SORU_SAYILARI.map((n) => (
                    <button key={n}
                      className={`pr-chip ${setupConfig.wordCount === n ? 'is-on' : ''}`}
                      onClick={() => setSetupConfig((c) => ({ ...c, wordCount: n }))}>
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pr-field">
                <span className="pr-label">{t('pr.setup.selection')}</span>
                <div className="pr-strategies">
                  {STRATEJILER.map(({ id, Icon }) => (
                    <button key={id}
                      className={`pr-strategy ${setupConfig.strategy === id ? 'is-on' : ''}`}
                      onClick={() => setSetupConfig((c) => ({ ...c, strategy: id }))}>
                      <Icon size={15} />
                      <span className="pr-strategy-name">{t(`pr.strategy.${id}`)}</span>
                      <span className="pr-strategy-desc">{t(`pr.strategy.${id}.desc`)}</span>
                    </button>
                  ))}
                </div>
              </div>

              {selectedModeType === 'ai_practice' && (
                <div className="pr-field">
                  <span className="pr-label">{t('pr.setup.level')}</span>
                  <div className="pr-chips">
                    {SEVIYELER.map((lvl) => (
                      <button key={lvl}
                        className={`pr-chip ${setupConfig.level === lvl ? 'is-on' : ''}`}
                        onClick={() => setSetupConfig((c) => ({ ...c, level: lvl }))}>
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="pr-setup-foot">
                <button className="pr-btn" onClick={() => setShowSetup(false)}>{t('pr.setup.cancel')}</button>
                <button className="pr-btn pr-btn-primary" onClick={() => executeGameStart(selectedModeType, setupConfig)}>
                  <Play size={16} /> {t('pr.setup.start')}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  /* ---------- Bitis ---------- */
  if (gamePhase === 'end') {
    const zamana = activeMode === 'time_attack';
    const deger = zamana ? correctCount : score;
    const mesaj = zamana
      ? (correctCount >= 20 ? t('pr.end.fast') : correctCount >= 10 ? t('pr.end.good') : t('pr.end.practice'))
      : (score >= 200 ? t('pr.end.perfect') : score >= 100 ? t('pr.end.great') : t('pr.end.retry'));

    return (
      <div className="pr">
        <div className="pr-result">
          <span className="pr-result-icon"><Trophy size={26} /></span>
          <h2 className="pr-result-title">{t('pr.end.title')}</h2>
          <div className="pr-result-score">
            {deger}<small>{zamana ? t('pr.end.correct') : t('pr.end.points')}</small>
          </div>
          <p className="pr-result-msg">{mesaj}</p>

          <div className="pr-result-stats">
            <div className="pr-stat">
              <span className="pr-stat-label"><Zap size={13} /> {t('pr.end.bestStreak')}</span>
              <span className="pr-stat-value">{maxCombo}</span>
            </div>
            <div className="pr-stat">
              <span className="pr-stat-label"><Target size={13} /> {t('pr.end.correctCount')}</span>
              <span className="pr-stat-value">
                {activeMode === 'match' ? totalMatchedCount : correctCount}
                {activeMode !== 'match' && activeMode !== 'time_attack' && <small> / {words.length}</small>}
              </span>
            </div>
          </div>

          <div className="pr-result-actions">
            <button className="pr-btn" onClick={oyunuBitir}><ArrowLeft size={15} /> {t('pr.end.modes')}</button>
            <button className="pr-btn pr-btn-primary"
              onClick={() => executeGameStart(activeMode, setupConfig)}>
              <RotateCcw size={15} /> {t('pr.end.again')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ---------- Yapay zeka rejimi ---------- */
  if (activeMode === 'ai_practice') {
    return <AIPractice words={words} level={setupConfig.level} onEnd={() => setGamePhase('end')} />;
  }

  const currentWord = words[currentIndex];

  if (!currentWord) {
    return (
      <div className="pr">
        <div className="pr-result">
          <h2 className="pr-result-title">{t('pr.end.noWords')}</h2>
          <button className="pr-btn pr-btn-primary" onClick={oyunuBitir}>
            <ArrowLeft size={15} /> {t('pr.end.modes')}
          </button>
        </div>
      </div>
    );
  }

  const ilerleme = activeMode === 'match'
    ? (totalMatchedCount / words.length) * 100
    : activeMode === 'time_attack'
      ? ((60 - timeLeft) / 60) * 100
      : (currentIndex / words.length) * 100;

  return (
    <div className={`pr pr-playing ${feedback ? `is-${feedback}` : ''}`}>
      {/* ---------- Ust zolaq ---------- */}
      <div className="pr-bar">
        <button className="pr-quit" onClick={oyunuBitir} title={t('pr.play.quit')}>
          <ArrowLeft size={16} />
        </button>

        <div className="pr-bar-info">
          {activeMode === 'time_attack' ? (
            <span className={`pr-timer ${timeLeft <= 10 ? 'is-low' : ''}`}>
              <Clock size={15} /> {timeLeft}s
            </span>
          ) : activeMode === 'match' ? (
            <span className="pr-counter">{t('pr.play.group', { a: currentMatchStage + 1, b: matchStages.length })}</span>
          ) : (
            <span className="pr-counter">{currentIndex + 1} / {words.length}</span>
          )}
        </div>

        <div className="pr-bar-right">
          {currentCombo > 1 && (
            <span className="pr-combo"><Flame size={13} /> {currentCombo}</span>
          )}
          <span className="pr-score">
            {activeMode === 'time_attack' ? t('pr.play.correctN', { n: correctCount }) : t('pr.play.pointsN', { n: score })}
          </span>
        </div>
      </div>

      <div className="pr-track"><div className="pr-track-fill" style={{ width: `${ilerleme}%` }} /></div>

      {/* ---------- Sual sahesi ---------- */}
      <div className="pr-stage">

        {/* Artikel tahmini */}
        {currentWordMode === 0 && (
          <div className="pr-q">
            <span className="pr-q-label">{t('pr.play.askArticle')}</span>
            <p className="pr-q-word">{currentWord.word}</p>
            <div className="pr-articles">
              {['der', 'die', 'das'].map((a) => (
                <button key={a} className={`pr-article ${a}`} onClick={() => handleArticleClick(a)} disabled={!!feedback}>
                  {a}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Almancasini yaz */}
        {currentWordMode === 1 && (
          <div className="pr-q">
            <span className="pr-q-label">{t('pr.play.askGerman')}</span>
            <p className="pr-q-word pr-q-tr">{currentWord.translation}</p>
            <form className="pr-answer" onSubmit={handleTranslationSubmit}>
              <input
                ref={cavabInputRef}
                type="text"
                value={translationInput}
                onChange={(e) => setTranslationInput(e.target.value)}
                placeholder={t('pr.play.germanPlaceholder')}
                autoComplete="off"
                autoCorrect="off"
                spellCheck="false"
                disabled={!!feedback}
              />
              <button type="submit" className="pr-btn pr-btn-primary" disabled={!!feedback || !translationInput.trim()}>
                {t('pr.play.check')}
              </button>
            </form>
            {feedback === 'wrong' && (
              <p className="pr-correct-answer">
                {t('pr.play.correctIs')} <strong>{currentWord.article !== 'none' ? `${currentWord.article} ` : ''}{currentWord.word}</strong>
              </p>
            )}
          </div>
        )}

        {/* Coxtan secmeli */}
        {currentWordMode === 2 && (
          <div className="pr-q">
            <span className="pr-q-label">{t('pr.play.askMeaning')}</span>
            <p className="pr-q-word">
              {currentWord.article !== 'none' && <span className="pr-q-art">{currentWord.article}</span>}
              {currentWord.word}
            </p>
            <div className="pr-options">
              {quizOptions.map((opt, i) => (
                <button key={i} className="pr-option" onClick={() => handleQuizOptionClick(opt)} disabled={!!feedback}>
                  {opt}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Eslestirme */}
        {currentWordMode === 4 && (
          <div className="pr-match">
            <p className="pr-q-label pr-match-label">{t('pr.play.matchLabel')}</p>
            <div className="pr-match-cols">
              <div className="pr-match-col">
                {matchGermanWords.map((item) => (
                  <button key={item.id}
                    className={`pr-match-item
                      ${matchedPairs.includes(item.id) ? 'is-done' : ''}
                      ${selectedGerman === item.id ? 'is-sel' : ''}
                      ${matchErrorData.german === item.id ? 'is-err' : ''}`}
                    onClick={() => handleMatchSelect('german', item.id)}
                    disabled={matchedPairs.includes(item.id)}>
                    {item.text}
                  </button>
                ))}
              </div>
              <div className="pr-match-col">
                {matchTurkishWords.map((item) => (
                  <button key={item.id}
                    className={`pr-match-item
                      ${matchedPairs.includes(item.id) ? 'is-done' : ''}
                      ${selectedTurkish === item.id ? 'is-sel' : ''}
                      ${matchErrorData.turkish === item.id ? 'is-err' : ''}`}
                    onClick={() => handleMatchSelect('turkish', item.id)}
                    disabled={matchedPairs.includes(item.id)}>
                    {item.text}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ---------- Geri bildirim ---------- */}
      {feedback && (
        <div className={`pr-feedback pr-feedback-${feedback}`} aria-live="polite">
          {feedback === 'correct' ? <Check size={44} /> : <X size={44} />}
        </div>
      )}
    </div>
  );
}
