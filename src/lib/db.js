/**
 * Supabase veri erisim katmani.
 * Veritabani snake_case, uygulama camelCase kullanir; donusum burada yapilir.
 */
import { supabase } from '../supabase';
import { localDateStr } from '../utils/localDate';

const PAGE = 1000; // PostgREST tek istekte en fazla 1000 satir doner

// ---------- donusumler ----------
const toWord = (r) => ({
  id: r.id,
  word: r.word,
  article: r.article,
  translation: r.translation,
  sentence: r.sentence,
  grammarInfo: r.grammar_info,
  category: r.category || [],
  repetition: r.repetition,
  interval: r.interval,
  easeFactor: r.ease_factor,
  nextReview: r.next_review,
  difficultyLevel: r.difficulty_level,
  mistakes: r.mistakes,
  createdAt: r.created_at,
});

const COLS = {
  word: 'word',
  article: 'article',
  translation: 'translation',
  sentence: 'sentence',
  grammarInfo: 'grammar_info',
  category: 'category',
  repetition: 'repetition',
  interval: 'interval',
  easeFactor: 'ease_factor',
  nextReview: 'next_review',
  difficultyLevel: 'difficulty_level',
  mistakes: 'mistakes',
};

const fromWord = (patch) => {
  const out = {};
  for (const [k, v] of Object.entries(patch)) {
    if (COLS[k]) out[COLS[k]] = v;
  }
  return out;
};

const check = (error, ne) => {
  if (error) throw new Error(ne + ': ' + error.message);
};

// 1000 satirdan fazlasini sayfalayarak ceker
const fetchAll = async (build) => {
  const rows = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await build().range(from, from + PAGE - 1);
    check(error, 'Veri okunamadi');
    rows.push(...data);
    if (data.length < PAGE) return rows;
  }
};

// ---------- kelimeler ----------
export const fetchWords = async () => {
  const rows = await fetchAll(() =>
    supabase.from('words').select('*').order('created_at', { ascending: false }).order('id')
  );
  return rows.map(toWord);
};

export const fetchDueWords = async () => {
  const rows = await fetchAll(() =>
    supabase.from('words').select('*').lte('next_review', new Date().toISOString()).order('id')
  );
  return rows.map(toWord);
};

export const addWord = async (data) => {
  const { data: row, error } = await supabase
    .from('words')
    .insert(fromWord(data))
    .select()
    .single();
  check(error, 'Kelime eklenemedi');
  return toWord(row);
};

export const updateWord = async (id, patch) => {
  const { error } = await supabase.from('words').update(fromWord(patch)).eq('id', id);
  check(error, 'Kelime guncellenemedi');
};

export const deleteWord = async (id) => {
  const { error } = await supabase.from('words').delete().eq('id', id);
  check(error, 'Kelime silinemedi');
};

export const setWordsCategory = async (ids, category) => {
  const { error } = await supabase.from('words').update({ category }).in('id', ids);
  check(error, 'Kategoriler guncellenemedi');
};

/** Atomik sayac artirma - 0'in altina inmez */
export const bumpMistakes = async (wordId, delta) => {
  const { error } = await supabase.rpc('bump_word_mistakes', { p_word_id: wordId, p_delta: delta });
  check(error, 'Hata sayaci guncellenemedi');
};

// ---------- gunluk istatistikler ----------
export const bumpDailyStat = async ({ review = 0, practice = 0 } = {}) => {
  const today = localDateStr();
  const { error } = await supabase.rpc('bump_daily_stat', {
    p_date: today,
    p_review: review,
    p_practice: practice,
  });
  check(error, 'Gunluk istatistik guncellenemedi');
};

export const fetchDailyStats = async () => {
  const rows = await fetchAll(() => supabase.from('daily_stats').select('*').order('date'));
  return rows.map((r) => ({
    id: r.date,
    date: r.date,
    reviewCount: r.review_count,
    practiceCount: r.practice_count,
  }));
};

// ---------- rekorlar ----------
/** Bilesenlerin bekledigi duz bicime cevirir: { quiz_score: 300, quiz_combo: 30, ... } */
export const fetchHighscores = async () => {
  const { data, error } = await supabase.from('highscores').select('*');
  check(error, 'Rekorlar okunamadi');
  const out = {};
  for (const r of data) {
    out[r.mode + '_score'] = r.best_score;
    out[r.mode + '_combo'] = r.best_combo;
  }
  return out;
};

export const saveHighscore = async (mode, score, combo) => {
  const { error } = await supabase.rpc('save_highscore', {
    p_mode: mode,
    p_score: Math.round(score || 0),
    p_combo: Math.round(combo || 0),
  });
  check(error, 'Rekor kaydedilemedi');
};

// ---------- canli dinleme (Supabase Realtime) ----------
/**
 * Tabloyu dinler; her degisiklikte loader() ile taze veriyi ceker ve cb'ye verir.
 * Geri donen fonksiyon aboneligi kapatir.
 */
export const subscribeTable = (table, loader, cb, onError) => {
  let active = true;
  let timer = null;

  const reload = async () => {
    try {
      const data = await loader();
      if (active) cb(data);
    } catch (e) {
      console.error('[' + table + '] yenileme hatasi:', e);
      if (active && onError) onError(e);
    }
  };

  reload();

  const channel = supabase
    .channel('rt-' + table + '-' + Math.random().toString(36).slice(2))
    .on('postgres_changes', { event: '*', schema: 'public', table }, () => {
      clearTimeout(timer);
      timer = setTimeout(reload, 250); // arka arkaya gelen degisiklikleri birlestir
    })
    .subscribe();

  return () => {
    active = false;
    clearTimeout(timer);
    supabase.removeChannel(channel);
  };
};
