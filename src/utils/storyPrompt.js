/**
 * Hekaye ucun prompt qurucusu.
 *
 * Zeif modeller de duzgun isləsin deye prompt catı belədir:
 *   ROL -> QAYDA -> SEVIYYE CERCIVESI -> HEDEF SOZLER -> CIXIS SEMASI -> YOXLAMA
 * Her sey konkretdir: "sade yaz" yerine "yalniz Prasens, cumle <= 8 soz".
 * Model beləliklə uydurmaga yer tapmir.
 */

export const SEVIYYELER = [
  {
    id: 'A1',
    adAcari: 'ds.level.A1',
    qayda: [
      'YALNIZ Präsens (indiki zaman). Perfekt, Präteritum, Futur QADAĞANDIR.',
      'Yalnız əsas cümlələr (Hauptsätze). Yan cümlə (weil, dass, wenn) İŞLƏTMƏ.',
      'Cümlələr ən çox 8 sözdən ibarət olsun.',
      'Ən çox işlənən 500 sözlük təməl lüğətdən kənara çıxma.',
      'Yalnız Nominativ və Akkusativ işlət. Dativ/Genitiv İŞLƏTMƏ.',
    ],
  },
  {
    id: 'A2',
    adAcari: 'ds.level.A2',
    qayda: [
      'Präsens və Perfekt işlət. Präteritum yalnız "war", "hatte" üçün olar.',
      '"weil", "dass", "und", "aber", "oder" ilə sadə yan cümlələr olar.',
      'Cümlələr ən çox 12 sözdən ibarət olsun.',
      'Dativ işlədə bilərsən, Genitiv İŞLƏTMƏ.',
      'Gündəlik həyat lüğəti: ev, iş, alış-veriş, səyahət, ailə.',
    ],
  },
  {
    id: 'B1',
    adAcari: 'ds.level.B1',
    qayda: [
      'Präsens, Perfekt, Präteritum sərbəst işlət.',
      'Yan cümlələr sərbəst: weil, dass, obwohl, während, wenn, als.',
      'Relativsatz (der/die/das ilə) işlədə bilərsən.',
      'Cümlələr ən çox 16 sözdən ibarət olsun.',
      'Bütün hallar (Nominativ, Akkusativ, Dativ, Genitiv) sərbəstdir.',
    ],
  },
  {
    id: 'B2',
    adAcari: 'ds.level.B2',
    qayda: [
      'Bütün zamanlar, Passiv və Konjunktiv II sərbəstdir.',
      'Mürəkkəb cümlə quruluşları, Partizipialkonstruktionen işlədə bilərsən.',
      'Nominalisierung və idiomatik ifadələr uyğundur.',
      'Cümlə uzunluğu sərbəstdir, amma oxunaqlı qalsın.',
    ],
  },
  {
    id: 'C1',
    adAcari: 'ds.level.C1',
    qayda: [
      'Zəngin, ədəbi dil. Bütün qrammatik quruluşlar sərbəstdir.',
      'İdiomlar, deyimlər, incə mənalar, üslub oyunları işlət.',
      'Mətn ədəbi keyfiyyətdə olsun, sadələşdirmə etmə.',
    ],
  },
];

export const TURLER = [
  { id: 'daily', adAcari: 'ds.genre.daily',
    ipucu: 'gündəlik, real bir səhnə (ev, iş, küçə, market); sadə və təbii dil' },
  { id: 'dialog', adAcari: 'ds.genre.dialog',
    ipucu: 'iki nəfər arasında canlı dialoq; hər replika "—" ilə yeni sətirdə başlasın' },
  { id: 'funny', adAcari: 'ds.genre.funny',
    ipucu: 'yüngül və gülməli; sonda gözlənilməz, amma məntiqli bir dönüş olsun' },
  { id: 'mystery', adAcari: 'ds.genre.mystery',
    ipucu: 'kiçik bir sirr qur, maraq saxla və SONDA cavabı aç - açılmamış qalmasın' },
  { id: 'adventure', adAcari: 'ds.genre.adventure',
    ipucu: 'hərəkətli səyahət və ya kəşf; məkan dəyişsin, gərginlik artsın' },
  { id: 'news', adAcari: 'ds.genre.news',
    ipucu: 'qısa xəbər üslubu: birinci cümlə əsas hadisəni versin, sonra təfərrüat; obyektiv dil, birinci şəxs YOX' },

  /* --- Yeni janrlar --- */
  { id: 'letter', adAcari: 'ds.genre.letter',
    ipucu: 'şəxsi məktub və ya e-poçt: salamlama (Liebe/Lieber ...), gövdə, sonda vidalaşma və imza' },
  { id: 'diary', adAcari: 'ds.genre.diary',
    ipucu: 'gündəlik qeydi: tarixlə başla, birinci şəxs, keçmiş zaman, şəxsi düşüncə və hisslər' },
  { id: 'interview', adAcari: 'ds.genre.interview',
    ipucu: 'müsahibə: jurnalistin sualları və qonağın cavabları növbələşsin; suallar sual işarəsi ilə bitsin' },
  { id: 'recipe', adAcari: 'ds.genre.recipe',
    ipucu: 'yemək resepti: əvvəlcə tərkib siyahısı, sonra nömrələnmiş addımlar; əmr forması (Imperativ) işlət' },
  { id: 'fairytale', adAcari: 'ds.genre.fairytale',
    ipucu: 'nağıl: "Es war einmal..." ilə başla, sadə keçmiş zaman (Präteritum), sonda kiçik bir nəticə' },
  { id: 'scifi', adAcari: 'ds.genre.scifi',
    ipucu: 'gələcəkdə keçən qısa elmi-fantastik səhnə; texnologiya təsvir olunsun, amma dil sadə qalsın' },
  { id: 'review', adAcari: 'ds.genre.review',
    ipucu: 'rəy yazısı (film, kitab, restoran): nə olduğu, nəyin xoşa gəldiyi, nəyin gəlmədiyi, sonda tövsiyə' },
  { id: 'howto', adAcari: 'ds.genre.howto',
    ipucu: 'izahedici mətn: bir şeyin necə edildiyini addım-addım anlat; "zuerst, dann, danach, zum Schluss" kimi bağlayıcılar işlət' },
];

export const UZUNLUQLAR = [
  { id: 'short', adAcari: 'ds.length.short', soz: 90 },
  { id: 'medium', adAcari: 'ds.length.medium', soz: 170 },
  { id: 'long', adAcari: 'ds.length.long', soz: 260 },
];

/**
 * Sistem mesaji - modelin rolu ve deyismez qaydalar.
 * @param {string} tercumeDili  tercumenin yazilacagi dilin adi
 *   DIQQET: hekaye HEMISE Almancadir, bu yalniz tercume/luget dilidir.
 */
export function sistemMesaji(tercumeDili = 'Azərbaycanca') {
  return `Sən Almancanı ana dili kimi bilən təcrübəli bir dil müəllimi və hekayə yazarısan.
Vəzifən: öyrəncinin öz söz siyahısından istifadə edərək qısa, MARAQLI və QRAMMATİK OLARAQ QÜSURSUZ Almanca mətn yazmaq.

Dəyişməz qaydalar:
1. Alman dilində SIFIR qrammatika səhvi. Artikellər, hallar, feil çəkimləri, söz sırası tam düzgün olmalıdır.
2. Verilən hədəf sözlərin HAMISINI mətndə işlət. Söz çəkimlənə bilər (məsələn "gehen" → "ging", "Haus" → "Häuser") - bu qəbul olunur.
3. Mətn bütöv bir hekayə olsun: başlanğıc, inkişaf, sonluq. Ayrı-ayrı əlaqəsiz cümlələr yığını YAZMA.
4. Tərcümə ${tercumeDili} dilində olsun - hərfi deyil, təbii və axıcı.
5. Cavabı YALNIZ JSON kimi ver. İzahat, giriş sözü, markdown YAZMA.
6. Uydurma söz icad etmə. Əmin olmadığın bir quruluşu işlətmə - sadəsini seç.`;
}

/**
 * Istifadeci mesajini qurur.
 * @param {object} p
 * @param {Array}  p.words       hedef sozler [{word, article, translation}]
 * @param {string} p.level       A1..C1
 * @param {string} p.genre       TURLER id
 * @param {string} p.length      UZUNLUQLAR id
 * @param {boolean} p.withGlossary  cetin sozler ucun kicik luget istenilsin
 */
export function buildStoryPrompt({ words, level, genre, length, withGlossary, tercumeDili = 'Azərbaycanca', t }) {
  const seviyye = SEVIYYELER.find((s) => s.id === level) || SEVIYYELER[2];
  const tur = TURLER.find((t) => t.id === genre) || TURLER[0];
  const uzunluq = UZUNLUQLAR.find((u) => u.id === length) || UZUNLUQLAR[1];

  const sozSiyahisi = words
    .map((w, i) => {
      const tam = w.article && w.article !== 'none' ? `${w.article} ${w.word}` : w.word;
      return `${i + 1}. ${tam} — ${w.translation}`;
    })
    .join('\n');

  const semaEkstra = withGlossary
    ? `,
  "glossary": [{ "word": "mətndəki çətin söz", "meaning": "${tercumeDili} dilində qısa mənası" }]`
    : '';

  // Janr adi model ucun oxunakli olsun (dil sozluyu verilibse ondan)
  const turAdi = t ? t(tur.adAcari) : tur.id;

  return `HƏDƏF SÖZLƏR (hamısı mətndə işlənməlidir):
${sozSiyahisi}

SƏVİYYƏ: ${seviyye.id}
Bu səviyyənin məcburi çərçivəsi:
${seviyye.qayda.map((q) => `- ${q}`).join('\n')}

JANR: ${turAdi} — ${tur.ipucu}
UZUNLUQ: təxminən ${uzunluq.soz} söz (±20 söz). Bundan çox və ya az YAZMA.

İŞ ADDIMLARI (özün üçün, cavabda göstərmə):
1. Hədəf sözləri oxu, hansı səhnədə hamısının təbii şəkildə keçə biləcəyini düşün.
2. Hekayəni qur: kim, harada, nə baş verir, necə bitir.
3. ${seviyye.id} çərçivəsinə uyğun yaz.
4. Yazdıqdan sonra YOXLA: (a) bütün hədəf sözlər varmı? (b) qrammatika səhvi varmı?
   (c) səviyyə qaydası pozulubmu? (d) söz sayı uyğundurmu? Səhv varsa düzəlt.

CAVAB FORMATI - dəqiq bu JSON, başqa heç nə:
{
  "title": "Almanca qısa başlıq (3-5 söz)",
  "story": "Almanca mətn. Abzasları \\n ilə ayır.",
  "translation": "Bütün mətnin ${tercumeDili} dilində təbii tərcüməsi, eyni abzas quruluşu ilə.",
  "usedWords": ["mətndə işlətdiyin hədəf sözlərin əsas formaları"]${semaEkstra}
}`;
}

/** Sozleri secme rejimleri. */
export const REJIMLER = [
  { id: 'AUTO', adAcari: 'ds.mode.AUTO', izahAcari: 'ds.mode.AUTO.desc' },
  { id: 'DUE', adAcari: 'ds.mode.DUE', izahAcari: 'ds.mode.DUE.desc' },
  { id: 'HARD', adAcari: 'ds.mode.HARD', izahAcari: 'ds.mode.HARD.desc' },
  { id: 'NEW', adAcari: 'ds.mode.NEW', izahAcari: 'ds.mode.NEW.desc' },
  { id: 'LEARNED', adAcari: 'ds.mode.LEARNED', izahAcari: 'ds.mode.LEARNED.desc' },
  { id: 'MIXED', adAcari: 'ds.mode.MIXED', izahAcari: 'ds.mode.MIXED.desc' },
];

/** Rejime gore soz hovuzunu suzur. */
export function pickWords(words, mode) {
  const indi = Date.now();
  switch (mode) {
    case 'LEARNED': return words.filter((w) => w.interval && w.interval >= 10);
    case 'NEW':     return words.filter((w) => !w.repetition || w.repetition === 0);
    case 'DUE':     return words.filter((w) => w.nextReview && new Date(w.nextReview).getTime() <= indi);
    case 'HARD':    return words.filter((w) => w.mistakes > 0).sort((a, b) => b.mistakes - a.mistakes);
    case 'MIXED':   return [...words];
    default: {
      // AUTO: yarisi cetinler, yarisi yeniler
      const cetin = words.filter((w) => w.mistakes > 0).sort((a, b) => b.mistakes - a.mistakes);
      const yeni = words.filter((w) => !w.repetition || w.repetition === 0);
      const qarisiq = [...cetin.slice(0, 10), ...yeni.slice(0, 10)];
      return qarisiq.length >= 3 ? qarisiq : [...words];
    }
  }
}
