import { useState, useEffect, useCallback, useRef } from 'react';
import { updateWord, bumpMistakes, bumpDailyStat } from '../lib/db';
import { useWords } from '../lib/store';
import { SkeletonReview } from './Skeleton';
import { speakGerman } from '../utils/speech';
import { calculateNextReview } from '../utils/srs';
import { shuffle } from '../utils/shuffle';
import { useToast } from './Toast';
import {
  Volume2, Frown, Brain, ThumbsUp, Zap, ArrowLeftRight, ListChecks, X, RotateCcw,
} from 'lucide-react';
import { useDil } from '../i18n';
import './ReviewDeck.css';

/* Qiymet dugmeleri - eyni sira ile klaviatura 1-4 duymelerine baglidir */
const GRADES = [
  { grade: 1, key: 'again', Icon: Frown },
  { grade: 2, key: 'hard',  Icon: Brain },
  { grade: 3, key: 'good',  Icon: ThumbsUp },
  { grade: 4, key: 'easy',  Icon: Zap },
];

export default function ReviewDeck() {
  const { t } = useDil();
  const { notify } = useToast();
  const { words, loading: anbarYuklenir, error: anbarXetasi, yenile } = useWords();
  const [dueCards, setDueCards] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [showList, setShowList] = useState(false);
  const [busy, setBusy] = useState(false);
  const sesXebardarligi = useRef(false);   // tebii ses xetasi bir defe bildirilsin
  const [isReverseMode, setIsReverseMode] = useState(() => localStorage.getItem('reviewReverseMode') === 'true');

  const currentCard = dueCards[currentIndex];

  /* Deste yalniz BIR defe qurulur: anbardaki sozlerden vadesi gelenler suzulur.
     Sonra realtime yenilenmeleri desteni qarisdirmasin deye burada saxlanilir -
     eks halda kart oxuyarkən siralama deyiserdi. */
  const desteQur = useCallback((siyahi) => {
    const indi = Date.now();
    const vadesiGelen = siyahi.filter((w) => w.nextReview && new Date(w.nextReview).getTime() <= indi);
    setDueCards(shuffle(vadesiGelen));
    setCurrentIndex(0);
    setIsFlipped(false);
  }, []);

  const desteQuruldu = useRef(false);
  useEffect(() => {
    if (anbarYuklenir || desteQuruldu.current) return;
    desteQuruldu.current = true;
    desteQur(words);
    setLoading(false);
  }, [anbarYuklenir, words, desteQur]);

  useEffect(() => { setLoadError(!!anbarXetasi); }, [anbarXetasi]);

  /* "Yeniden yoxla" dugmesi: anbari tezeleyib desteni yenidən qurur */
  const fetchDueCards = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const taze = await yenile();
      desteQur(taze ?? words);
    } catch (error) {
      console.error('Error fetching cards:', error);
      setLoadError(true);
      notify(t('review.error.load'), 'error');
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [yenile, desteQur, words]);

  /* Oyrenme faizi */
  const calculateProgress = (item) => {
    if (!item) return 0;
    if (item.interval && item.interval >= 10) return 100;
    if (!item.repetition) return 0;
    return Math.min(99, Math.round(((item.interval || 0) / 10) * 100));
  };

  /* Siyahidan secilen kelimeni novbenin basina al */
  const jumpToCard = (cardId) => {
    const target = dueCards.findIndex((c) => c.id === cardId);
    if (target < 0) return;
    const deck = [...dueCards];
    [deck[currentIndex], deck[target]] = [deck[target], deck[currentIndex]];
    setDueCards(deck);
    setIsFlipped(false);
    setShowList(false);
  };

  const toggleReverse = () => {
    const v = !isReverseMode;
    setIsReverseMode(v);
    localStorage.setItem('reviewReverseMode', v);
  };

  /* ---------------- Sesli oxuma ---------------- */
  const handleAudio = async (e) => {
    e?.stopPropagation();
    if (!currentCard) return;

    const metin = currentCard.article !== 'none'
      ? `${currentCard.article} ${currentCard.word}`
      : currentCard.word;

    const { usul, xeta } = await speakGerman(metin);

    // Tebii ses alinmayibsa sebebi BIR DEFE bildirilir - her kartda tekrarlamaq yorucudur
    if (usul === 'sistem' && xeta && !sesXebardarligi.current) {
      sesXebardarligi.current = true;
      const acarYox = xeta.kod === 'ACAR_YOX';
      notify(
        acarYox
          ? t('review.voice.noKey')
          : `${t('review.voice.failed')} (${xeta.message})`,
        acarYox ? 'info' : 'warning',
        6000,
      );
    }
  };

  /* ---------------- Qiymetlendirme ---------------- */
  const handleGrade = async (grade) => {
    if (!currentCard || busy) return;
    setBusy(true);

    const newState = calculateNextReview(
      grade,
      currentCard.repetition || 0,
      currentCard.interval || 1,
      currentCard.easeFactor || 2.5,
    );

    const willBumpMistakes = grade === 1;

    // Zorlanma indeksi
    let cur = currentCard.difficultyLevel;
    if (cur === undefined) {
      const reps = currentCard.repetition || 0;
      cur = reps > 0 ? Math.min(100, Math.round(((currentCard.mistakes || 0) / reps) * 100)) : 0;
    }
    const delta = { 1: 35, 2: 15, 3: -5, 4: -35 }[grade] ?? 0;
    newState.difficultyLevel = Math.max(0, Math.min(100, Math.round(cur + delta)));

    try {
      await updateWord(currentCard.id, newState);
      if (willBumpMistakes) await bumpMistakes(currentCard.id, 1);
      await bumpDailyStat({ review: 1 });

      if (currentIndex < dueCards.length - 1) {
        setIsFlipped(false);
        setTimeout(() => setCurrentIndex((i) => i + 1), 160);
      } else {
        setDueCards([]);
      }
    } catch (error) {
      console.error('Error updating card:', error);
      notify(t('review.error.save'), 'error');
    } finally {
      setBusy(false);
    }
  };

  /* ---------------- Klaviatura qisayollari ---------------- */
  useEffect(() => {
    const onKey = (e) => {
      if (showList || !currentCard) return;
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        if (!isFlipped) setIsFlipped(true);
      } else if (isFlipped && ['1', '2', '3', '4'].includes(e.key)) {
        e.preventDefault();
        handleGrade(Number(e.key));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isFlipped, currentCard, showList, busy, currentIndex, dueCards]);

  /* ---------------- Ekranlar ---------------- */
  if (loading || anbarYuklenir) return <SkeletonReview />;

  if (loadError) {
    return (
      <div className="rv-state">
        <h3>{t('review.error.title')}</h3>
        <p>{t('review.error.text')}</p>
        <button className="rv-btn-primary" onClick={fetchDueCards}><RotateCcw size={16} /> {t('review.error.retry')}</button>
      </div>
    );
  }

  if (dueCards.length === 0) {
    return (
      <div className="rv-state rv-done">
        <div className="rv-done-mark">✓</div>
        <h3>{t('review.done.title')}</h3>
        <p>{t('review.done.text')}</p>
        <button className="rv-btn-primary" onClick={fetchDueCards}><RotateCcw size={16} /> {t('review.done.recheck')}</button>
      </div>
    );
  }

  const kalan = dueCards.length - currentIndex;
  const yuzde = (currentIndex / dueCards.length) * 100;
  const remainingCards = dueCards.slice(currentIndex);
  const prog = calculateProgress(currentCard);

  return (
    <div className="rv">
      {/* ---------- Ust zolaq ---------- */}
      <div className="rv-bar">
        <div className="rv-bar-left">
          <span className="rv-count">{kalan}</span>
          <span className="rv-count-label">{t('review.remaining')}</span>
        </div>

        <div
          className="rv-track"
          role="progressbar"
          aria-valuenow={Math.round(yuzde)}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div className={`rv-track-fill ${yuzde > 0 ? 'is-live' : ''}`} style={{ width: `${yuzde}%` }}>
            <span className="rv-track-glow" aria-hidden="true" />
          </div>
        </div>

        <div className="rv-bar-right">
          <button className="rv-tool" onClick={toggleReverse}
                  title={t('review.reverse.title')}>
            <ArrowLeftRight size={15} />
            <span>{isReverseMode ? t('review.dir.reverse') : t('review.dir.forward')}</span>
          </button>
          <button className="rv-tool" onClick={() => setShowList(true)} title={t('review.list.title')}>
            <ListChecks size={15} />
            <span>{t('review.list')}</span>
          </button>
        </div>
      </div>

      {/* ---------- Kart ---------- */}
      <div className="rv-stage">
        <div
          className={`rv-card ${isFlipped ? 'is-flipped' : ''}`}
          onClick={() => !isFlipped && setIsFlipped(true)}
          role="button"
          tabIndex={0}
        >
          <div className="rv-card-inner">

            {/* On uz */}
            <div className="rv-face rv-front">
              <div className="rv-face-top">
                <span className="rv-prog" title={t('review.progress.title')}>%{prog}</span>
                <button className="rv-audio" onClick={handleAudio} title={t('review.listen')}>
                  <Volume2 size={18} />
                </button>
              </div>

              <div className="rv-face-body">
                {isReverseMode ? (
                  <p className={`rv-word rv-word-tr ${currentCard.translation.length > 26 ? 'is-long' : ''}`}>{currentCard.translation}</p>
                ) : (
                  <>
                    {currentCard.article !== 'none' && (
                      <span className={`rv-art ${currentCard.article}`}>{currentCard.article}</span>
                    )}
                    <p className="rv-word">{currentCard.word}</p>
                  </>
                )}
              </div>

              <p className="rv-hint">{t('review.flip.hint')} <kbd>{t('review.flip.key')}</kbd></p>
            </div>

            {/* Arxa uz */}
            <div className="rv-face rv-back">
              <div className="rv-face-top">
                <span className="rv-prog" title={t('review.progress.title')}>%{prog}</span>
                <button className="rv-audio" onClick={handleAudio} title={t('review.listen')}>
                  <Volume2 size={18} />
                </button>
              </div>

              <div className="rv-face-body">
                {isReverseMode ? (
                  <>
                    {currentCard.article !== 'none' && (
                      <span className={`rv-art ${currentCard.article}`}>{currentCard.article}</span>
                    )}
                    <p className="rv-word">{currentCard.word}</p>
                  </>
                ) : (
                  <p className={`rv-word rv-word-tr ${currentCard.translation.length > 26 ? 'is-long' : ''}`}>{currentCard.translation}</p>
                )}

                {currentCard.grammarInfo && (
                  <p className="rv-grammar">{currentCard.grammarInfo}</p>
                )}
              </div>

              {currentCard.sentence && (
                <p className="rv-sentence">{currentCard.sentence}</p>
              )}
            </div>

          </div>
        </div>
      </div>

      {/* ---------- Qiymet dugmeleri ---------- */}
      <div className={`rv-grades ${isFlipped ? 'is-open' : ''}`}>
        {GRADES.map(({ grade, key, Icon }) => (
          <button
            key={key}
            className={`rv-grade rv-${key}`}
            onClick={() => handleGrade(grade)}
            disabled={busy}
            tabIndex={isFlipped ? 0 : -1}
          >
            <Icon size={19} />
            <span className="rv-grade-label">{t(`review.grade.${key}`)}</span>
            <span className="rv-grade-note">{t(`review.grade.${key}.note`)}</span>
            <span className="rv-grade-key">{grade}</span>
          </button>
        ))}
      </div>

      {/* ---------- Siyahi ---------- */}
      {showList && (
        <div className="rv-sheet-scrim" onClick={() => setShowList(false)}>
          <div className="rv-sheet" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <div className="rv-sheet-head">
              <h3>{t('review.sheet.title')} <span>({remainingCards.length})</span></h3>
              <button className="rv-sheet-close" onClick={() => setShowList(false)} aria-label={t('review.sheet.close')}>
                <X size={18} />
              </button>
            </div>
            <p className="rv-sheet-desc">{t('review.sheet.desc')}</p>

            <div className="rv-sheet-list">
              {remainingCards.map((c) => {
                const p = calculateProgress(c);
                const renk = p >= 100 ? 'var(--success)' : p > 0 ? 'var(--info)' : 'var(--text-3)';
                return (
                  <button key={c.id} className="rv-sheet-item" onClick={() => jumpToCard(c.id)}>
                    <span className="rv-sheet-word">
                      {c.article !== 'none' && <span className="rv-sheet-art">{c.article}</span>}
                      {c.word}
                    </span>
                    <span className="rv-sheet-tr">{c.translation}</span>
                    <span className="rv-sheet-prog" style={{ color: renk }}>%{p}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
