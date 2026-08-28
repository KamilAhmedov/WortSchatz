/**
 * Paylasilan veri anbari.
 *
 * PROBLEM: her bilesen oz-ozune `subscribeTable` cagirirdi. Sekme deyisende
 * bilesen yenidən qurulur, veri bastan cekilirdi - 1150 sozluk siyahi her defe
 * ~140 KB. Elave olaraq her sekme ucun ayri realtime kanali acilirdi.
 *
 * HELL: her cedvel ucun BIR nusxe veri + BIR realtime kanali burada saxlanilir.
 * Bilesenler yalniz abune olur:
 *   - anbarda veri varsa DERHAL onu alir (yukleme ekrani gorunmur)
 *   - veri deyisende (realtime) hamisi birlikde yenilenir
 *   - sekme deyisende hec ne yenidən cekilmir
 */
import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../supabase';
import { fetchWords, fetchDailyStats, fetchHighscores } from './db';

const YUKLEYICILER = {
  words: fetchWords,
  daily_stats: fetchDailyStats,
  highscores: fetchHighscores,
};

/** cedvel -> { data, loading, error, dinleyiciler, kanal, sorgu } */
const anbar = new Map();

function girisAl(cedvel) {
  if (!anbar.has(cedvel)) {
    anbar.set(cedvel, {
      data: null, loading: false, error: null,
      dinleyiciler: new Set(), kanal: null, sorgu: null, timer: null,
    });
  }
  return anbar.get(cedvel);
}

function xeberVer(cedvel) {
  const g = girisAl(cedvel);
  const anlik = { data: g.data, loading: g.loading, error: g.error };
  g.dinleyiciler.forEach((fn) => fn(anlik));
}

/** Veriyi cekir. Eyni anda bir nece sorgu getmesin deye kohnesi varsa ona qosulur. */
async function yukle(cedvel, mecburi = false) {
  const g = girisAl(cedvel);
  if (g.sorgu) return g.sorgu;                 // artiq gedir
  if (g.data !== null && !mecburi) return g.data;

  g.loading = true;
  g.error = null;
  xeberVer(cedvel);

  g.sorgu = (async () => {
    try {
      const data = await YUKLEYICILER[cedvel]();
      g.data = data;
      g.error = null;
      return data;
    } catch (e) {
      console.error(`[anbar:${cedvel}] yuklenmedi`, e);
      g.error = e;
      throw e;
    } finally {
      g.loading = false;
      g.sorgu = null;
      xeberVer(cedvel);
    }
  })();

  return g.sorgu.catch(() => null);
}

/** Realtime kanalini bir defe acir. */
function kanalAc(cedvel) {
  const g = girisAl(cedvel);
  if (g.kanal) return;

  g.kanal = supabase
    .channel(`store-${cedvel}`)
    .on('postgres_changes', { event: '*', schema: 'public', table: cedvel }, () => {
      // Ard-arda gelen deyisiklikleri birlesdir
      clearTimeout(g.timer);
      g.timer = setTimeout(() => yukle(cedvel, true), 250);
    })
    .subscribe();
}

/** Cixisda ve ya hesab deyisende hamisini sifirla. */
export function anbariTemizle() {
  anbar.forEach((g, cedvel) => {
    clearTimeout(g.timer);
    if (g.kanal) supabase.removeChannel(g.kanal);
    g.kanal = null; g.data = null; g.error = null; g.loading = false; g.sorgu = null;
    xeberVer(cedvel);
  });
}

/** Bir cedvele abune olan umumi hook. */
function useCedvel(cedvel) {
  const g = girisAl(cedvel);
  const [hal, setHal] = useState({ data: g.data, loading: g.data === null, error: g.error });

  useEffect(() => {
    const giris = girisAl(cedvel);
    const dinleyici = (anlik) => setHal(anlik);
    giris.dinleyiciler.add(dinleyici);

    kanalAc(cedvel);
    if (giris.data === null && !giris.sorgu) {
      yukle(cedvel);
    } else {
      // Anbarda hazir veri var - derhal ver
      setHal({ data: giris.data, loading: giris.loading, error: giris.error });
    }

    return () => { giris.dinleyiciler.delete(dinleyici); };
  }, [cedvel]);

  const yenile = useCallback(() => yukle(cedvel, true), [cedvel]);

  return { data: hal.data, loading: hal.loading, error: hal.error, yenile };
}

export function useWords() {
  const { data, loading, error, yenile } = useCedvel('words');
  return { words: data ?? [], loading: loading && data === null, error, yenile };
}

export function useDailyStats() {
  const { data, loading, error, yenile } = useCedvel('daily_stats');
  return { dailyStats: data ?? [], loading: loading && data === null, error, yenile };
}

export function useHighscores() {
  const { data, loading, error, yenile } = useCedvel('highscores');
  return { highscores: data ?? {}, loading: loading && data === null, error, yenile };
}

/** Yazma emeliyyatindan sonra derhal tezelemek ucun (realtime-i gozlemeden). */
export function yenidenYukle(cedvel) {
  return yukle(cedvel, true);
}
