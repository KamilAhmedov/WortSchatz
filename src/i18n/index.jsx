/**
 * Dil altqurumu.
 *
 * Prinsip: BIR kontekst, BIR duz acar-deyer sozluk. Iç-içə obyekt yoxdur ki,
 * acarlarin hansi dilde çatmadigini bir baxisda gormek mumkun olsun
 * (scripts/dil-yoxla.cjs bunu avtomatik yoxlayir).
 *
 * Istifade:
 *   const { t } = useDil();
 *   t('nav.review')                 -> "Təkrar"
 *   t('review.remaining', { n: 5 }) -> "5 kart qaldı"
 */

import { createContext, useContext, useState, useEffect, useMemo } from 'react';
import tr from './tr';
import az from './az';
import de from './de';

export const DILLER = [
  { id: 'tr', ad: 'Türkçe', qisa: 'TR' },
  { id: 'az', ad: 'Azərbaycanca', qisa: 'AZ' },
  { id: 'de', ad: 'Deutsch', qisa: 'DE' },
];

const SOZLUKLER = { tr, az, de };
const YADDAS_ACARI = 'appDil';
const EHTIYAT_DIL = 'az';

const DilContext = createContext(null);

function ilkDil() {
  try {
    const s = localStorage.getItem(YADDAS_ACARI);
    if (s && SOZLUKLER[s]) return s;
  } catch { /* localStorage baglidir */ }
  return EHTIYAT_DIL;
}

export function DilProvider({ children }) {
  const [dil, setDil] = useState(ilkDil);

  useEffect(() => {
    try { localStorage.setItem(YADDAS_ACARI, dil); } catch { /* onemli deyil */ }
    document.documentElement.lang = dil;
    // Brauzer tabinin basligi da secilen dile uyğunlasir
    const basliq = (SOZLUKLER[dil] || SOZLUKLER[EHTIYAT_DIL])['app.title'];
    if (basliq) document.title = basliq;
  }, [dil]);

  const deyer = useMemo(() => {
    const sozluk = SOZLUKLER[dil] || SOZLUKLER[EHTIYAT_DIL];

    /**
     * @param {string} acar   "nav.review" kimi duz acar
     * @param {object} [deyisenler]  metndeki {n} yerlerini doldurur
     */
    const t = (acar, deyisenler) => {
      let metin = sozluk[acar];

      if (metin === undefined) {
        metin = SOZLUKLER[EHTIYAT_DIL][acar];
        if (import.meta.env.DEV) console.warn(`[dil] "${acar}" ${dil} dilinde yoxdur`);
      }
      if (metin === undefined) return acar;

      if (deyisenler) {
        for (const [k, v] of Object.entries(deyisenler)) {
          metin = metin.split(`{${k}}`).join(v);
        }
      }
      return metin;
    };

    return { dil, setDil, t };
  }, [dil]);

  return <DilContext.Provider value={deyer}>{children}</DilContext.Provider>;
}

export function useDil() {
  const c = useContext(DilContext);
  if (!c) throw new Error('useDil yalnız DilProvider içində işlənə bilər');
  return c;
}
