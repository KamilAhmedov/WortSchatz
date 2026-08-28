/**
 * Axtaris motoru - sehv yazmaga dozumlu.
 *
 * Uc problemi hell edir:
 *  1. Umlaut/diakritik: "grunden" yazanda "gründen" tapilsin, "pencere" yazanda
 *     "pəncərə" tapilsin.
 *  2. Yazi sehvleri: "Fentser" -> "Fenster" (herf yerdeyisme, eksik/artiq herf).
 *  3. Siralama: en yaxin uygunluq yuxarida olsun.
 */

/** Diakritikleri ve dil xususi herfleri sade latin herflerine cevirir. */
export function normalize(text) {
  if (!text) return '';
  return String(text)
    .toLocaleLowerCase('tr')
    .replace(/ß/g, 'ss')
    .replace(/ə/g, 'e')
    .replace(/[ıİ]/g, 'i')
    .normalize('NFD')                 // diakritikleri ayir
    .replace(/[̀-ͯ]/g, '')  // ve at
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Levenshtein mesafesi (limitli).
 * `limit`-den boyuk mesafelerde erken dayanir - uzun siyahilarda surətli olsun.
 */
export function editDistance(a, b, limit = 3) {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > limit) return limit + 1;
  if (!a.length) return b.length;
  if (!b.length) return a.length;

  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  const cur = new Array(b.length + 1);

  for (let i = 1; i <= a.length; i++) {
    cur[0] = i;
    let satirMin = cur[0];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      cur[j] = Math.min(cur[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
      // yerdeyisme (transposition): "fentser" -> "fenster"
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        cur[j] = Math.min(cur[j], prev[j - 2] !== undefined ? prev[j - 2] + 1 : cur[j]);
      }
      if (cur[j] < satirMin) satirMin = cur[j];
    }
    if (satirMin > limit) return limit + 1;
    prev = [...cur];
  }
  return prev[b.length];
}

/** Uzunluga gore icaze verilen sehv sayi: qisa sozde 1, uzun sozde 2. */
function toleransi(uzunluq) {
  if (uzunluq <= 3) return 0;
  if (uzunluq <= 5) return 1;
  return 2;
}

/**
 * Bir sahenin sorğuya ne qeder uyduğunu qiymetlendirir.
 * Yuksek bal = daha yaxsi uygunluq. 0 = uymur.
 */
function saheBali(saheXam, sorguNorm) {
  const sahe = normalize(saheXam);
  if (!sahe) return 0;

  if (sahe === sorguNorm) return 100;              // tam beraber
  if (sahe.startsWith(sorguNorm)) return 88;       // basdan baslayir
  if (sahe.includes(sorguNorm)) return 74;         // icinde var

  // soz-soz yoxla: "das haus ist" icinde "haus"
  const sozler = sahe.split(/[\s,;/()-]+/).filter(Boolean);
  for (const s of sozler) {
    if (s === sorguNorm) return 82;
    if (s.startsWith(sorguNorm)) return 70;
  }

  // sehv yazmaya dozum
  const tol = toleransi(sorguNorm.length);
  if (tol > 0) {
    if (editDistance(sahe, sorguNorm, tol) <= tol) return 60;
    for (const s of sozler) {
      if (Math.abs(s.length - sorguNorm.length) <= tol && editDistance(s, sorguNorm, tol) <= tol) return 52;
      // sozun bası sehv yazilib: "fentser..." kimi
      if (s.length > sorguNorm.length) {
        const bas = s.slice(0, sorguNorm.length);
        if (editDistance(bas, sorguNorm, tol) <= tol) return 44;
      }
    }
  }
  return 0;
}

/**
 * Sozleri sorğuya gore suzur ve uygunluğa gore sıralayır.
 * Sorğu bos olduqda siyahi olduğu kimi qayidir.
 *
 * @param {Array} words  kelime obyektleri
 * @param {string} query kullanicinin yazdigi metin
 * @returns {Array} suzulmus ve siralanmis kelimeler
 */
export function searchWords(words, query) {
  const q = normalize(query);
  if (!q) return words;

  // Bir nece soz yazilibsa hamisi uymalidir ("das haus" kimi)
  const parcalar = q.split(' ').filter(Boolean);

  const netice = [];
  for (const w of words) {
    const saheler = [
      { deger: w.word, cekii: 1.0 },
      { deger: w.translation, cekii: 0.95 },
      { deger: w.article && w.article !== 'none' ? `${w.article} ${w.word}` : '', cekii: 0.9 },
      { deger: w.grammarInfo, cekii: 0.5 },
      { deger: w.sentence, cekii: 0.45 },
      { deger: Array.isArray(w.category) ? w.category.join(' ') : w.category, cekii: 0.4 },
    ];

    let toplam = 0;
    let hamisiUydu = true;

    for (const p of parcalar) {
      let enYaxsi = 0;
      for (const { deger, cekii } of saheler) {
        if (!deger) continue;
        const bal = saheBali(deger, p) * cekii;
        if (bal > enYaxsi) enYaxsi = bal;
      }
      if (enYaxsi === 0) { hamisiUydu = false; break; }
      toplam += enYaxsi;
    }

    if (hamisiUydu) netice.push({ w, bal: toplam / parcalar.length });
  }

  netice.sort((a, b) => b.bal - a.bal);
  return netice.map((n) => n.w);
}

/** Sorğunun tam uygunluq tapib-tapmadigini bildirir (ipucu gostermek ucun). */
export function hasExactMatch(words, query) {
  const q = normalize(query);
  if (!q) return true;
  return words.some((w) => {
    const a = normalize(w.word);
    const b = normalize(w.translation);
    return a.includes(q) || b.includes(q);
  });
}
