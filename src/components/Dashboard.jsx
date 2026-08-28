import { useMemo } from 'react';
import {
  BookOpen, CheckCircle2, RefreshCw, Sparkles, Flame, AlertTriangle,
  CalendarClock, Layers, ArrowRight, PartyPopper,
} from 'lucide-react';
import { useWords, useDailyStats } from '../lib/store';
import { localDateStr } from '../utils/localDate';
import { SkeletonPanels } from './Skeleton';
import DailyStory from './DailyStory';
import { useDil } from '../i18n';
import './Dashboard.css';

/** Sehife acilan saata gore salamlama */
function salam() {
  const s = new Date().getHours();
  if (s < 6) return 'db.greet.night';
  if (s < 12) return 'db.greet.morning';
  if (s < 18) return 'db.greet.day';
  return 'db.greet.evening';
}

export default function Dashboard({ onGoToReview }) {
  const { t } = useDil();
  const { words, loading } = useWords();
  const { dailyStats } = useDailyStats();

  const veri = useMemo(() => {
    const indi = Date.now();
    const learned = words.filter((w) => w.interval && w.interval >= 10).length;
    const learning = words.filter((w) => w.repetition > 0 && (!w.interval || w.interval < 10)).length;
    const newWords = words.filter((w) => !w.repetition || w.repetition === 0).length;
    const due = words.filter((w) => w.nextReview && new Date(w.nextReview).getTime() <= indi).length;

    // Calisma serisi: bugunden geriye kesintisiz aktiv gunler
    let streak = 0;
    for (let i = 0; i < 400; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const g = localDateStr(d);
      const rec = dailyStats.find((s) => s.id === g || s.date === g);
      const aktif = (rec?.reviewCount || 0) + (rec?.practiceCount || 0) > 0;
      if (aktif) streak++;
      else if (i > 0) break;
    }

    const bugun = localDateStr();
    const bugunKaydi = dailyStats.find((s) => s.id === bugun || s.date === bugun);
    const bugunToplam = (bugunKaydi?.reviewCount || 0) + (bugunKaydi?.practiceCount || 0);

    // Kateqoriyalar
    const kategoriler = Object.entries(
      words.reduce((acc, w) => {
        const cats = Array.isArray(w.category) && w.category.length ? w.category : [w.category || 'Genel'];
        cats.forEach((c) => { acc[c] = (acc[c] || 0) + 1; });
        return acc;
      }, {}),
    ).sort((a, b) => b[1] - a[1]);

    const zorlananlar = [...words]
      .filter((w) => w.mistakes > 0)
      .sort((a, b) => b.mistakes - a.mistakes)
      .slice(0, 5);

    return {
      learned, learning, newWords, due, streak, bugunToplam, kategoriler, zorlananlar,
      toplam: words.length,
      yuzde: words.length ? Math.round((learned / words.length) * 100) : 0,
    };
  }, [words, dailyStats]);

  if (loading) return <SkeletonPanels count={2} />;

  const { learned, learning, newWords, due, streak, bugunToplam,
    kategoriler, zorlananlar, toplam, yuzde } = veri;

  // Halqa qrafigi ucun
  const R = 52;
  const cevre = 2 * Math.PI * R;

  const durumlar = [
    { deger: toplam,   Icon: BookOpen,     sinif: 'total' },
    { deger: learned,  Icon: CheckCircle2, sinif: 'learned' },
    { deger: learning, Icon: RefreshCw,    sinif: 'learning' },
    { deger: newWords, Icon: Sparkles,     sinif: 'new' },
  ];

  return (
    <div className="db">
      {/* ---------- Bugunun paneli ---------- */}
      <section className="db-hero">
        <div className="db-hero-text">
          <p className="db-greet">{t(salam())}</p>
          {due > 0 ? (
            <>
              <h2 className="db-hero-title">
                <strong>{due}</strong> {t('db.due.unit')}
              </h2>
              <p className="db-hero-sub">
                {bugunToplam > 0
                  ? t('db.due.didToday', { n: bugunToplam })
                  : t('db.due.startBest')}
              </p>
              <button className="db-cta" onClick={() => onGoToReview?.('review')}>
                {t('db.due.cta')} <ArrowRight size={16} />
              </button>
            </>
          ) : (
            <>
              <h2 className="db-hero-title db-done">
                <PartyPopper size={22} /> {t('db.done.title')}
              </h2>
              <p className="db-hero-sub">
                {bugunToplam > 0
                  ? t('db.done.didToday', { n: bugunToplam })
                  : t('db.done.none')}
              </p>
            </>
          )}
        </div>

        {/* Ogrenme halqasi */}
        <div className="db-ring" role="img" aria-label={t('db.ring.aria', { n: yuzde })}>
          <svg viewBox="0 0 128 128">
            <circle className="db-ring-bg" cx="64" cy="64" r={R} />
            <circle
              className="db-ring-fill"
              cx="64" cy="64" r={R}
              strokeDasharray={cevre}
              strokeDashoffset={cevre - (cevre * yuzde) / 100}
            />
          </svg>
          <div className="db-ring-center">
            <span className="db-ring-value">%{yuzde}</span>
            <span className="db-ring-label">{t('db.ring.label')}</span>
          </div>
        </div>
      </section>

      {/* ---------- Seri + bugun ---------- */}
      <section className="db-strip">
        <div className="db-strip-item">
          <span className="db-strip-icon streak"><Flame size={16} /></span>
          <div>
            <span className="db-strip-value">{t('db.strip.days', { n: streak })}</span>
            <span className="db-strip-label">{t('db.strip.streak')}</span>
          </div>
        </div>
        <div className="db-strip-item">
          <span className="db-strip-icon today"><CalendarClock size={16} /></span>
          <div>
            <span className="db-strip-value">{bugunToplam}</span>
            <span className="db-strip-label">{t('db.strip.today')}</span>
          </div>
        </div>
        <div className="db-strip-item">
          <span className="db-strip-icon due"><RefreshCw size={16} /></span>
          <div>
            <span className="db-strip-value">{due}</span>
            <span className="db-strip-label">{t('db.strip.due')}</span>
          </div>
        </div>
      </section>

      {/* ---------- Durum kartlari ---------- */}
      <section className="db-cards">
        {durumlar.map(({ deger, Icon, sinif }) => (
          <div className={`db-card db-${sinif}`} key={sinif}>
            <span className="db-card-icon"><Icon size={17} /></span>
            <span className="db-card-value">{deger}</span>
            <span className="db-card-name">{t(`db.card.${sinif}`)}</span>
            <span className="db-card-desc">{t(`db.card.${sinif}.desc`)}</span>
          </div>
        ))}
      </section>

      {/* ---------- Gunun hekayesi (AI) ---------- */}
      <DailyStory words={words} />

      {/* ---------- Kateqoriyalar ---------- */}
      {kategoriler.length > 0 && (
        <section className="db-panel">
          <h3 className="db-panel-title"><Layers size={16} /> {t('db.categories')}</h3>
          <div className="db-cats">
            {kategoriler.map(([cat, count]) => (
              <span className="db-cat" key={cat}>
                {t(`cat.${cat}`)}<b>{count}</b>
              </span>
            ))}
          </div>
        </section>
      )}

      {/* ---------- Zorlanilan sozler ---------- */}
      <section className="db-panel">
        <h3 className="db-panel-title"><AlertTriangle size={16} /> {t('db.weak.title')}</h3>

        {zorlananlar.length > 0 ? (
          <ul className="db-weak">
            {zorlananlar.map((w) => (
              <li className="db-weak-row" key={w.id}>
                <span className="db-weak-word">
                  {w.article !== 'none' && <span className={`db-art ${w.article}`}>{w.article}</span>}
                  {w.word}
                </span>
                <span className="db-weak-tr">{w.translation}</span>
                <span className="db-weak-count">{t('db.weak.count', { n: w.mistakes })}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="db-empty">{t('db.weak.empty')}</p>
        )}
      </section>
    </div>
  );
}
