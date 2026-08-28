import { useState, useEffect } from 'react';
import { useWords, useDailyStats, useHighscores } from '../lib/store';
import { SkeletonStats } from './Skeleton';
import { localDateStr } from '../utils/localDate';
import { useToast } from './Toast';
import {
  PieChart as RePieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis,
  Tooltip as ReTooltip, ResponsiveContainer, AreaChart, Area, CartesianGrid,
} from 'recharts';
import {
  Search, Flame, BarChart2, Activity, Calendar, Shuffle, AlertTriangle,
  ShieldCheck, PieChart, Layers, Trophy, Medal, Crown, Swords, Target,
  BookOpen, CheckCircle2, Sparkles,
} from 'lucide-react';
import { useDil } from '../i18n';
import './Statistics.css';

/* Sakit, az doymus renkler (Servio palitrasi) */
const C = {
  learned: 'var(--success)',
  learning: 'var(--accent)',
  fresh: 'var(--text-3)',
  der: 'var(--color-der)',
  die: 'var(--color-die)',
  das: 'var(--color-das)',
  other: 'var(--line-3)',
  review: 'var(--info)',
  practice: 'var(--accent)',
};

/* Recharts ucun oz ipucu qutumuz - tema ile uyumlu */
function Tip({ active, payload, label, birim = '' }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="st-tip">
      {label !== undefined && <div className="st-tip-label">{label}</div>}
      {payload.map((p, i) => (
        <div className="st-tip-row" key={i}>
          <span className="st-tip-dot" style={{ background: p.color || p.payload?.color }} />
          <span>{p.name}: <strong>{p.value}</strong>{birim}</span>
        </div>
      ))}
    </div>
  );
}

export default function Statistics() {
  const { t } = useDil();
  const { notify } = useToast();
  const { words, loading, error: yukXetasi } = useWords();
  const { dailyStats } = useDailyStats();
  const { highscores } = useHighscores();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedWord, setSelectedWord] = useState(null);

  // Secili kelime yenilenende karnesi de tezelensin
  useEffect(() => {
    if (!selectedWord) return;
    const guncel = words.find((w) => w.id === selectedWord.id);
    if (guncel && guncel !== selectedWord) setSelectedWord(guncel);
  }, [words, selectedWord]);

  useEffect(() => {
    if (yukXetasi) notify(t('stat.loadError'), 'error');
  }, [yukXetasi, notify, t]);

  if (loading) return <SkeletonStats />;

  if (words.length === 0) {
    return (
      <div className="st-blank">
        <BarChart2 size={56} style={{ marginBottom: '1rem', opacity: 0.4 }} />
        <h3>{t('stat.empty.title')}</h3>
        <p>{t('stat.empty.text')}</p>
      </div>
    );
  }

  /* ---------------- 1) Ogrenme durumu ---------------- */
  const learnedCount = words.filter((w) => w.interval && w.interval >= 10).length;
  const learningCount = words.filter((w) => w.repetition > 0 && (!w.interval || w.interval < 10)).length;
  const newCount = words.filter((w) => !w.repetition || w.repetition === 0).length;

  const statusData = [
    { name: t('stat.status.learned'), value: learnedCount, color: C.learned },
    { name: t('stat.status.learning'), value: learningCount, color: C.learning },
    { name: t('stat.status.new'), value: newCount, color: C.fresh },
  ].filter((d) => d.value > 0);

  /* ---------------- 2) Artikel dagilimi ---------------- */
  let derCount = 0, dieCount = 0, dasCount = 0, noneCount = 0;
  words.forEach((w) => {
    if (w.article === 'der') derCount++;
    else if (w.article === 'die') dieCount++;
    else if (w.article === 'das') dasCount++;
    else noneCount++;
  });

  const articleData = [
    { name: 'Der', count: derCount, fill: C.der },
    { name: 'Die', count: dieCount, fill: C.die },
    { name: 'Das', count: dasCount, fill: C.das },
    { name: t('stat.articles.other'), count: noneCount, fill: C.other },
  ];

  /* ---------------- 3) 7 gunluk tekrar plani ---------------- */
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const dayNames = [0, 1, 2, 3, 4, 5, 6].map((i) => t(`stat.day.${i}`));
  const scheduleDays = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() + i);
    scheduleDays.push({
      label: i === 0 ? t('stat.schedule.todayLabel') : i === 1 ? t('stat.schedule.tomorrow') : dayNames[d.getDay()],
      count: 0,
    });
  }
  words.forEach((w) => {
    if (!w.nextReview) return;
    const rd = new Date(w.nextReview);
    rd.setHours(0, 0, 0, 0);
    const diff = Math.floor((rd.getTime() - today.getTime()) / 86400000);
    if (diff <= 0) scheduleDays[0].count++;
    else if (diff < 7) scheduleDays[diff].count++;
  });

  /* ---------------- 4) Son 30 gun ---------------- */
  const last30Days = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = localDateStr(d);
    const found = dailyStats.find((s) => s.id === dateStr || s.date === dateStr);
    last30Days.push({
      name: dateStr.slice(5),
      // Acarlar dile gore qurulur - qrafikdeki dataKey ile eyni olmalidir
      [t('stat.activity.review')]: found?.reviewCount || 0,
      [t('stat.activity.practice')]: found?.practiceCount || 0,
    });
  }

  /* Calisma serisi: bugunden geriye kesintisiz aktiv gun sayisi */
  let streak = 0;
  for (let i = 0; i < 400; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = localDateStr(d);
    const rec = dailyStats.find((s) => s.id === dateStr || s.date === dateStr);
    const aktif = (rec?.reviewCount || 0) + (rec?.practiceCount || 0) > 0;
    if (aktif) streak++;
    else if (i > 0) break;   // bugun hele calisilmayibsa seri qirilmir
  }

  const bugun = localDateStr();
  const bugunKaydi = dailyStats.find((s) => s.id === bugun || s.date === bugun);
  const bugunToplam = (bugunKaydi?.reviewCount || 0) + (bugunKaydi?.practiceCount || 0);

  /* ---------------- 5) Kateqoriya hakimiyeti ---------------- */
  const categoryStats = {};
  words.forEach((w) => {
    const cats = Array.isArray(w.category) && w.category.length > 0 ? w.category : [w.category || 'Genel'];
    const isLearned = w.interval && w.interval >= 10;
    cats.forEach((c) => {
      if (!categoryStats[c]) categoryStats[c] = { name: c, total: 0, learned: 0 };
      categoryStats[c].total++;
      if (isLearned) categoryStats[c].learned++;
    });
  });

  const catList = Object.values(categoryStats)
    .sort((a, b) => b.total - a.total)
    .slice(0, 7)
    .map((c) => ({ ...c, pct: Math.round((c.learned / c.total) * 100) }));

  /* ---------------- 6) Kelime karnesi ---------------- */
  const filteredWords = searchTerm.trim() === ''
    ? []
    : words.filter((w) => {
        const s = searchTerm.toLowerCase();
        return (w.word || '').toLowerCase().includes(s) || (w.translation || '').toLowerCase().includes(s);
      }).slice(0, 15);

  const calculateDifficulty = (word) => {
    if (word.difficultyLevel !== undefined) return word.difficultyLevel;
    const reps = word.repetition || 0;
    const mistakes = word.mistakes || 0;
    if (reps === 0) return 0;
    return Math.min(100, Math.round((mistakes / reps) * 100));
  };

  const getDifficultyColor = (d) => {
    if (d === 0 && !selectedWord?.repetition) return 'var(--text-3)';
    if (d < 15) return 'var(--success)';
    if (d < 40) return 'var(--warning)';
    return 'var(--danger)';
  };

  const getDifficultyLabel = (d) => {
    if (d === 0 && !selectedWord?.repetition) return t('stat.diff.none');
    if (d < 15) return t('stat.diff.easy');
    if (d < 40) return t('stat.diff.medium');
    return t('stat.diff.hard');
  };

  const ogrenmeOrani = (w) => {
    if (w.interval && w.interval >= 10) return 100;
    if (!w.repetition) return 0;
    return Math.min(99, Math.round(((w.interval || 0) / 10) * 100));
  };

  /* ---------------- Rekordlar ---------------- */
  const getBadge = (score, mode) => {
    if (!score) return null;
    const [legend, master, rookie] = mode === 'time_attack' ? [35, 20, 10] : [300, 200, 100];
    if (score >= legend) return <span className="st-badge legend"><Crown size={13} /> {t('stat.badge.legend')}</span>;
    if (score >= master) return <span className="st-badge master"><Swords size={13} /> {t('stat.badge.master')}</span>;
    if (score >= rookie) return <span className="st-badge rookie"><Target size={13} /> {t('stat.badge.rookie')}</span>;
    return null;
  };

  const modlar = [
    { key: 'time_attack', birim: t('stat.unit.correct') },
    { key: 'mixed', birim: t('stat.unit.points') },
    { key: 'quiz', birim: t('stat.unit.points') },
    { key: 'match', birim: t('stat.unit.points') },
  ];

  return (
    <div className="st-page">
      <h2 className="st-title"><PieChart size={22} /> {t('stat.title')}</h2>

      {/* ---------- Ozet ---------- */}
      <div className="st-summary">
        <div className="st-sum">
          <div className="st-sum-label"><BookOpen size={13} /> {t('stat.sum.total')}</div>
          <div className="st-sum-value">{words.length}</div>
        </div>
        <div className="st-sum">
          <div className="st-sum-label"><CheckCircle2 size={13} /> {t('stat.sum.learned')}</div>
          <div className="st-sum-value">
            {learnedCount}<small>%{words.length ? Math.round((learnedCount / words.length) * 100) : 0}</small>
          </div>
        </div>
        <div className="st-sum">
          <div className="st-sum-label"><Flame size={13} /> {t('stat.sum.streak')}</div>
          <div className="st-sum-value">{streak}<small>{t('stat.unit.days')}</small></div>
        </div>
        <div className="st-sum">
          <div className="st-sum-label"><Sparkles size={13} /> {t('stat.sum.today')}</div>
          <div className="st-sum-value">{bugunToplam}<small>{t('stat.unit.actions')}</small></div>
        </div>
      </div>

      {/* ---------- Qrafikler ---------- */}
      <div className="st-grid">

        {/* Ogrenme durumu */}
        <div className="st-card">
          <div className="st-card-head">
            <h3 className="st-card-title"><Activity size={16} /> {t('stat.status.title')}</h3>
          </div>
          <div className="st-chart" style={{ height: 190 }}>
            <ResponsiveContainer>
              <RePieChart>
                <Pie data={statusData} cx="50%" cy="50%" innerRadius={52} outerRadius={76}
                     paddingAngle={2} dataKey="value" stroke="none">
                  {statusData.map((e, i) => <Cell key={i} fill={e.color} />)}
                </Pie>
                <ReTooltip content={<Tip birim={t('stat.unit.words')} />} />
              </RePieChart>
            </ResponsiveContainer>
          </div>
          <div className="st-legend">
            {statusData.map((d) => (
              <span className="st-legend-item" key={d.name}>
                <span className="st-legend-dot" style={{ background: d.color }} />
                {d.name} · {d.value}
              </span>
            ))}
          </div>
        </div>

        {/* Artikel dagilimi */}
        <div className="st-card">
          <div className="st-card-head">
            <h3 className="st-card-title"><PieChart size={16} /> {t('stat.articles.title')}</h3>
          </div>
          <div className="st-chart" style={{ height: 190 }}>
            <ResponsiveContainer>
              <BarChart data={articleData} layout="vertical" margin={{ top: 4, right: 16, left: 4, bottom: 4 }}>
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} width={46}
                       tick={{ fontSize: 12 }} />
                <ReTooltip cursor={{ fill: 'var(--hover-layer)' }} content={<Tip birim={t('stat.unit.words')} />} />
                <Bar dataKey="count" name={t('stat.unit.words').trim()} radius={[0, 5, 5, 0]} barSize={18}>
                  {articleData.map((e, i) => <Cell key={i} fill={e.fill} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 7 gunluk plan */}
        <div className="st-card">
          <div className="st-card-head">
            <h3 className="st-card-title"><Calendar size={16} /> {t('stat.schedule.title')}</h3>
            <span className="st-card-note">{t('stat.schedule.today', { n: scheduleDays[0].count })}</span>
          </div>
          <div className="st-chart" style={{ height: 190 }}>
            <ResponsiveContainer>
              <BarChart data={scheduleDays} margin={{ top: 6, right: 6, left: -22, bottom: 0 }}>
                <CartesianGrid strokeDasharray="2 4" vertical={false} stroke="var(--line)" />
                <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11 }} allowDecimals={false} />
                <ReTooltip cursor={{ fill: 'var(--hover-layer)' }} content={<Tip birim=" kelime" />} />
                <Bar dataKey="count" name="Kelime" fill={C.review} radius={[5, 5, 0, 0]} barSize={26} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Kateqoriya hakimiyeti */}
        <div className="st-card">
          <div className="st-card-head">
            <h3 className="st-card-title"><Layers size={16} /> {t('stat.cats.title')}</h3>
            <span className="st-card-note">{t('stat.cats.note')}</span>
          </div>
          <div className="st-cats">
            {catList.map((c) => (
              <div className="st-cat-row" key={c.name}>
                <span className="st-cat-name" title={t(`cat.${c.name}`)}>{t(`cat.${c.name}`)}</span>
                <span className="st-cat-val">%{c.pct} · {c.learned}/{c.total}</span>
                <span className="st-cat-track">
                  <span className="st-cat-fill" style={{ width: `${c.pct}%` }} />
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* 30 gunluk aktivlik */}
        <div className="st-card wide">
          <div className="st-card-head">
            <h3 className="st-card-title"><Activity size={16} /> {t('stat.activity.title')}</h3>
            <div className="st-legend" style={{ marginTop: 0 }}>
              <span className="st-legend-item"><span className="st-legend-dot" style={{ background: C.review }} /> {t('stat.activity.review')}</span>
              <span className="st-legend-item"><span className="st-legend-dot" style={{ background: C.practice }} /> {t('stat.activity.practice')}</span>
            </div>
          </div>
          <div className="st-chart" style={{ height: 220 }}>
            <ResponsiveContainer>
              <AreaChart data={last30Days} margin={{ top: 6, right: 6, left: -22, bottom: 0 }}>
                <defs>
                  <linearGradient id="fillReview" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#74a8e0" stopOpacity={0.16} />
                    <stop offset="100%" stopColor="#74a8e0" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="fillPractice" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#d99552" stopOpacity={0.16} />
                    <stop offset="100%" stopColor="#d99552" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="2 4" vertical={false} stroke="var(--line)" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11 }} minTickGap={26} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11 }} allowDecimals={false} width={38} />
                <ReTooltip content={<Tip />} />
                <Area type="monotone" dataKey={t('stat.activity.review')} stroke={C.review} strokeWidth={2}
                      fill="url(#fillReview)" dot={false} activeDot={{ r: 3.5, strokeWidth: 0 }} />
                <Area type="monotone" dataKey={t('stat.activity.practice')} stroke={C.practice} strokeWidth={2}
                      fill="url(#fillPractice)" dot={false} activeDot={{ r: 3.5, strokeWidth: 0 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* ---------- Rekordlar ---------- */}
      <div className="st-card">
        <div className="st-card-head">
          <h3 className="st-card-title"><Trophy size={16} /> {t('stat.records.title')}</h3>
        </div>
        <div className="st-records">
          {modlar.map(({ key, birim }) => (
            <div className="st-rec" key={key}>
              <span className="st-rec-mode">{t(`stat.mode.${key}`)}</span>
              <span className="st-rec-score">
                {highscores[`${key}_score`] || 0}<small> {birim}</small>
              </span>
              <span className="st-rec-combo">
                <Medal size={13} /> {t('stat.records.bestStreak')} {highscores[`${key}_combo`] || 0}
              </span>
              {getBadge(highscores[`${key}_score`] || 0, key)}
            </div>
          ))}
        </div>
        <p className="st-hint" dangerouslySetInnerHTML={{ __html: t('stat.records.hint') }} />
      </div>

      {/* ---------- Kelime karnesi ---------- */}
      <div className="st-card">
        <div className="st-card-head">
          <h3 className="st-card-title"><Search size={16} /> {t('stat.report.title')}</h3>
          <span className="st-card-note">{t('stat.report.note')}</span>
        </div>

        <div className="st-search-wrap">
          <Search size={17} />
          <input
            type="text"
            className="st-search"
            placeholder={t('stat.report.search')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {searchTerm.length > 0 && (
          filteredWords.length === 0
            ? <p className="st-empty">{t('stat.report.notFound')}</p>
            : (
              <div className="st-pills">
                {filteredWords.map((w) => (
                  <button
                    key={w.id}
                    className={`st-pill ${selectedWord?.id === w.id ? 'is-active' : ''}`}
                    onClick={() => setSelectedWord(w)}
                  >
                    {w.article !== 'none' ? `${w.article} ` : ''}{w.word}
                  </button>
                ))}
              </div>
            )
        )}

        {selectedWord && (
          <div className="st-report">
            <div className="st-report-head">
              <div>
                <h4 className="st-report-word">
                  {selectedWord.article !== 'none' && (
                    <span className={`st-art ${selectedWord.article}`}>{selectedWord.article}</span>
                  )}
                  {selectedWord.word}
                </h4>
                <div className="st-report-tr">{selectedWord.translation}</div>
              </div>
              <button className="st-close" onClick={() => setSelectedWord(null)}>{t('stat.report.close')}</button>
            </div>

            <div className="st-report-grid">
              <div className="st-metric">
                <div className="st-metric-label"><Shuffle size={13} /> {t('stat.report.seen')}</div>
                <div className="st-metric-value">{selectedWord.repetition || 0}</div>
              </div>
              <div className="st-metric">
                <div className="st-metric-label"><AlertTriangle size={13} /> {t('stat.report.mistakes')}</div>
                <div className="st-metric-value" style={{ color: selectedWord.mistakes > 0 ? 'var(--danger)' : undefined }}>
                  {selectedWord.mistakes || 0}
                </div>
              </div>
              <div className="st-metric">
                <div className="st-metric-label"><ShieldCheck size={13} /> {t('stat.report.progress')}</div>
                <div className="st-metric-value" style={{ color: 'var(--success)' }}>
                  %{ogrenmeOrani(selectedWord)}
                </div>
              </div>
            </div>

            {(() => {
              const d = calculateDifficulty(selectedWord);
              const renk = getDifficultyColor(d);
              return (
                <div className="st-diff">
                  <div className="st-diff-head">
                    <span className="st-diff-label"><Flame size={14} /> {t('stat.report.diff')}</span>
                    <span style={{ color: renk, fontWeight: 700 }}>{getDifficultyLabel(d)}</span>
                  </div>
                  <div className="st-diff-track">
                    <div className="st-diff-fill" style={{ width: `${d}%`, background: renk }} />
                  </div>
                  <div className="st-diff-foot">
                    <span>{t('stat.report.diffRate', { n: d })}</span>
                    <span>{t('stat.report.diffNote')}</span>
                  </div>
                </div>
              );
            })()}
          </div>
        )}
      </div>
    </div>
  );
}
