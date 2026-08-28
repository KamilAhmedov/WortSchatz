/**
 * Dil sözlüklərini yoxlayır:
 *   - hansı açar bir dildə var, o birində yoxdur
 *   - hansı açar kodda işlənir, amma sözlükdə yoxdur
 *   - hansı açar sözlükdə var, amma kodda heç işlənmir (ölü açar)
 *
 * Şablon açarlar (t(`nav.${id}`)) də tanınır: "nav." ön-şəkilçisi ilə
 * başlayan bütün açarlar işlənmiş sayılır.
 *
 * İşlətmək: node scripts/dil-yoxla.cjs
 */
const fs = require('fs');
const path = require('path');

const I18N = path.join('src', 'i18n');
const KOD = path.join('src');
const ESAS = 'az';   // əsas sözlük - çatmayan açar buradan götürülür

/** Sözlük faylından açarları oxuyur (ES modulu olduğu üçün sadə naxışla). */
function acarlar(fayl) {
  const s = fs.readFileSync(fayl, 'utf8');
  const tapilan = new Set();
  const naxis = /^\s*'([^']+)'\s*:/gm;
  let m;
  while ((m = naxis.exec(s)) !== null) tapilan.add(m[1]);
  return tapilan;
}

const onSekilciler = new Set();
const sabitAcarlar = new Set();

/** Bütün .jsx/.js fayllarında t('...') və t(`...${`) çağırışlarını toplayır. */
function kodAcarlari(qovluq, yigin = new Set()) {
  for (const ad of fs.readdirSync(qovluq)) {
    const tam = path.join(qovluq, ad);
    if (fs.statSync(tam).isDirectory()) {
      kodAcarlari(tam, yigin);
      continue;
    }
    if (!/\.jsx?$/.test(ad)) continue;
    // Sözlüklərin özü atlanır (az.js, tr.js…), amma i18n/index.jsx koddur
    if (/i18n$/.test(qovluq) && /^[a-z]{2}\.js$/.test(ad)) continue;

    const s = fs.readFileSync(tam, 'utf8');
    let m;

    const duz = /\bt\(\s*'([^']+)'/g;
    while ((m = duz.exec(s)) !== null) yigin.add(m[1]);

    const sablon = /\bt\(\s*`([^`$]*)\$\{/g;
    while ((m = sablon.exec(s)) !== null) onSekilciler.add(m[1]);

    // Dolayi islenen acarlar: adi bir sabitde/obyektde saxlanir
    // (mes. adAcari: 'ai.task.story'), sonra t(dəyişən) kimi cagirilir.
    const sabit = /'([a-z][a-zA-Z0-9]*(?:\.[a-zA-Z0-9_]+)+)'/g;
    while ((m = sabit.exec(s)) !== null) sabitAcarlar.add(m[1]);
  }
  return yigin;
}

/* --- Sözlükləri yığ --- */
const fayllar = fs.readdirSync(I18N).filter((f) => /^[a-z]{2}\.js$/.test(f));
const sozlukler = {};
for (const f of fayllar) sozlukler[f.replace('.js', '')] = acarlar(path.join(I18N, f));

if (!sozlukler[ESAS]) throw new Error(`Əsas sözlük tapılmadı: ${ESAS}.js`);

const islenen = kodAcarlari(KOD);
const esasAcarlar = sozlukler[ESAS];

console.log(
  Object.entries(sozlukler).map(([d, a]) => `${d}: ${a.size}`).join(', ')
  + ` açar | kodda işlənən: ${islenen.size}`,
);

const yaz = (basliq, siyahi) => {
  if (!siyahi.length) { console.log(`OK   ${basliq}: yoxdur`); return 0; }
  console.log(`XƏTA ${basliq} (${siyahi.length}):`);
  siyahi.forEach((k) => console.log('       - ' + k));
  return 1;
};

let problem = 0;

/* Hər dil əsas sözlüklə tutuşdurulur */
for (const [dil, acar] of Object.entries(sozlukler)) {
  if (dil === ESAS) continue;
  problem += yaz(`${dil}: tərcümə olunmayan açar`, [...esasAcarlar].filter((k) => !acar.has(k)));
  problem += yaz(`${dil}: ${ESAS} sözlüyündə olmayan açar`, [...acar].filter((k) => !esasAcarlar.has(k)));
}

problem += yaz('Kodda işlənir, sözlükdə yoxdur',
  [...islenen].filter((k) => !esasAcarlar.has(k)));

const dolayiIslenir = (k) => sabitAcarlar.has(k)
  || [...onSekilciler].some((on) => k.startsWith(on));

const oluAcarlar = [...esasAcarlar].filter((k) => !islenen.has(k) && !dolayiIslenir(k));
if (oluAcarlar.length) {
  console.log(`QEYD Sözlükdə var, kodda tapılmadı (${oluAcarlar.length}) - zərərsiz, amma yoxlayın:`);
  oluAcarlar.forEach((k) => console.log('       - ' + k));
} else {
  console.log('OK   Ölü açar: yoxdur');
}

process.exit(problem ? 1 : 0);
