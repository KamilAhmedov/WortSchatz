/**
 * Asistanin beyni.
 *
 * DIQQET: model JSON yox, SERBEST METN yazir. Kicik modeller uzun tebii metni
 * JSON icine yazanda qacislari pozurdular ve sohbet "xeta" ile bitirdi.
 * Yalniz soz elave etmek lazim olanda cavabin sonuna <<<ADD_WORD ...>>> bloku
 * elave olunur - onu burada ayirib tesdiq kartina cevirivik.
 */

/* Ad ve sual metnleri dil sozluyunden gelir (sualAcari yoxdursa derhal islenir) */
export const HIZLI_ISLER = [
  { id: 'add',     adAcari: 'chat.task.add',     sualAcari: 'chat.task.add.q' },
  { id: 'fix',     adAcari: 'chat.task.fix',     sualAcari: 'chat.task.fix.q' },
  { id: 'explain', adAcari: 'chat.task.explain', sualAcari: 'chat.task.explain.q' },
  { id: 'grammar', adAcari: 'chat.task.grammar', sualAcari: 'chat.task.grammar.q' },
  { id: 'talk',    adAcari: 'chat.task.talk',    sualAcari: 'chat.task.talk.q' },
  { id: 'weak',    adAcari: 'chat.task.weak',    sualAcari: null },
  { id: 'quiz',    adAcari: 'chat.task.quiz',    sualAcari: null },
  { id: 'example', adAcari: 'chat.task.example', sualAcari: 'chat.task.example.q' },
];

/**
 * Sistem mesaji.
 * @param {string} cavabDili  cavablarin yazilacagi dilin adi ("Türkçe" kimi).
 *   DIQQET: bu YALNIZ izahat dilidir. Oyrenilen dil hemise Almancadir -
 *   numune cumleler, meşqler ve duzelisler Almanca qalir.
 */
export function asistanSistem(cavabDili = 'Azərbaycanca') {
  return `Sən "WortSchatz" adlı şəxsi Almanca öyrənmə tətbiqinin köməkçisisən.
İstifadəçi Almanca öyrənir.

QAYDALAR:
1. İzahatlarını, şərhlərini və suallarını HƏMİŞƏ ${cavabDili} dilində yaz.
2. ALMANCA HİSSƏLƏR ALMANCA QALIR: nümunə cümlələr, məşq cümlələri,
   düzəldilmiş cümlələr, sözlər və qrammatika nümunələri Almanca yazılır.
   Yalnız onların izahı ${cavabDili} dilindədir.
3. Qısa və dolğun ol. "Əlbəttə, kömək edim" kimi giriş cümlələri yazma - birbaşa cavaba keç.
4. Almanca yazdığın hər şey qrammatik olaraq qüsursuz olsun: artikel, hal, feil çəkimi, söz sırası.
5. Səhv düzəldəndə: əvvəl DÜZGÜN Almanca variantı yaz, sonra 1-2 cümlə ilə niyəsini izah et.
6. Sənə istifadəçinin söz siyahısı haqqında məlumat verilir - sual onunla bağlıdırsa istifadə et.
7. Bilmədiyini uydurma. Əmin deyilsənsə açıq de.
8. Sadə mətn yaz. Markdown başlıq, ulduz və ya ### işlətmə. Siyahı lazımdırsa sətrin əvvəlinə "-" qoy.
9. Cavabın 200 sözdən uzun olmasın, əgər istifadəçi açıq şəkildə uzun izah istəməyibsə.

SÖZ ƏLAVƏ ETMƏ:
İstifadəçi AÇIQ şəkildə yeni söz əlavə etmək istəyirsə, cavabının SONUNA tam olaraq bu bloku əlavə et:

<<<ADD_WORD
word: Almanca söz (isimlərdə böyük hərflə)
article: der və ya die və ya das və ya none
translation: sözün mənası - ${cavabDili} dilində (əsas məna birinci, lazım gələrsə vergüllə 2-4 məna)
sentence: sözün keçdiyi qısa Almanca nümunə cümlə
grammar: isimsə "Plural: die ..."; feildirsə "Partizip II: ... (haben/sein)"; vacib qayda varsa " · " ilə əlavə et
category: Genel və ya Seyahat və ya Yiyecek/İçecek və ya Fiiller və ya Sıfatlar və ya Zaman/Mekan və ya Meslekler və ya Aile/İnsanlar və ya Vücut/Sağlık və ya Ev/Eşyalar
>>>

Blokdan əvvəl qısa bir cümlə yaz.
Sadəcə sözün mənası soruşulursa bu bloku YAZMA - adi izah ver.`;
}

/** Sahe adina gore blokdan deyer cixarir. */
function saheOxu(govde, ad) {
  const naxis = new RegExp('^\\s*' + ad + '\\s*:\\s*(.+)$', 'im');
  const tapilan = govde.match(naxis);
  return tapilan ? tapilan[1].trim() : '';
}

/**
 * Modelin cavabindan <<<ADD_WORD ...>>> blokunu ayirir.
 * @returns {{reply: string, action: object|null}}
 */
export function parseAssistantReply(text) {
  if (!text) return { reply: '', action: null };

  const blok = text.match(/<<<ADD_WORD([\s\S]*?)>>>/i);
  if (!blok) return { reply: text.trim(), action: null };

  const reply = text.slice(0, blok.index).trim();
  const govde = blok[1];
  const word = saheOxu(govde, 'word');

  if (!word) return { reply: reply || text.trim(), action: null };

  const artikel = saheOxu(govde, 'article').toLowerCase();

  return {
    // reply bos qalarsa komponent dilə uyğun mətn qoyur
    reply,
    action: {
      type: 'add_word',
      word,
      article: ['der', 'die', 'das'].includes(artikel) ? artikel : 'none',
      translation: saheOxu(govde, 'translation'),
      sentence: saheOxu(govde, 'sentence'),
      grammarInfo: saheOxu(govde, 'grammar') || saheOxu(govde, 'grammarInfo'),
      category: saheOxu(govde, 'category'),
    },
  };
}

/**
 * Istifadecinin sozlerinden qisa, faydali kontekst qurur.
 * Butun siyahini gondermirik (1000+ soz cox token yeyir) - yalniz lazimlisini.
 */
export function buildContext(words, userText = '') {
  if (!words?.length) return 'İstifadəçinin hələ sözü yoxdur.';

  const indi = Date.now();
  const oyrenilmis = words.filter((w) => w.interval >= 10).length;
  const tekrarGozleyen = words.filter((w) => w.nextReview && new Date(w.nextReview).getTime() <= indi).length;

  const cetinler = [...words]
    .filter((w) => w.mistakes > 0)
    .sort((a, b) => b.mistakes - a.mistakes)
    .slice(0, 12)
    .map((w) => `${w.article !== 'none' ? w.article + ' ' : ''}${w.word} (${w.translation}) - ${w.mistakes} səhv`);

  const axtarisSozleri = userText.toLowerCase().match(/[\p{L}]{3,}/gu) || [];
  const uygunlar = words
    .filter((w) => axtarisSozleri.some((s) =>
      w.word?.toLowerCase().includes(s) || w.translation?.toLowerCase().includes(s)))
    .slice(0, 8)
    .map((w) => {
      const tam = w.article !== 'none' ? `${w.article} ${w.word}` : w.word;
      const qr = w.grammarInfo ? ` [${w.grammarInfo}]` : '';
      const cm = w.sentence ? ` | "${w.sentence}"` : '';
      return `${tam} = ${w.translation}${qr}${cm}`;
    });

  const parcalar = [
    `İstifadəçinin siyahısında ${words.length} söz var. ${oyrenilmis}-i öyrənilib, ${tekrarGozleyen}-i bu gün təkrar gözləyir.`,
  ];
  if (cetinler.length) parcalar.push(`Ən çox səhv etdiyi sözlər:\n${cetinler.join('\n')}`);
  if (uygunlar.length) parcalar.push(`Sualla əlaqəli ola biləcək sözləri:\n${uygunlar.join('\n')}`);

  return parcalar.join('\n\n');
}

/** Hizli is ucun hazir mesaj. */
export function hizliIsMesaji(id, ekstra = '') {
  switch (id) {
    case 'add':     return `"${ekstra}" sözünü siyahıma əlavə etmək istəyirəm. Məlumatlarını hazırla.`;
    case 'fix':     return `Bu Almanca cümləmi yoxla və səhvləri düzəlt:\n"${ekstra}"`;
    case 'explain': return `"${ekstra}" sözünü izah et: mənası, artikeli, cəm halı, işlənmə qaydası və bir nümunə cümlə.`;
    case 'grammar': return ekstra;
    case 'talk':    return `Mənimlə "${ekstra}" mövzusunda Almanca danışıq praktikası et. Sən rolda qal, mən cavab verim. Səhvlərimi qısaca düzəlt. Sadə başla və hər cavabından sonra mənə sual ver.`;
    case 'weak':    return 'Ən çox səhv etdiyim sözləri götür, hər biri üçün yadda saxlamağa kömək edən qısa bir ipucu ver.';
    case 'quiz':    return 'Siyahımdakı sözlərdən 5 sual hazırla və mənə ver. Cavablarımı gözlə, hamısını bir yerdə yoxla. Cavabları indi yazma.';
    case 'example': return `"${ekstra}" sözü üçün 3 fərqli nümunə cümlə yaz və hər birinin altında Azərbaycanca tərcüməsini ver.`;
    default:        return ekstra;
  }
}
