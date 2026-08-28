/**
 * Fisher-Yates karistirma.
 *
 * NEDEN: `arr.sort(() => 0.5 - Math.random())` yaygin bir kalip ama BOZUKTUR.
 * Sort algoritmasi tutarli bir karsilastirici bekler; rastgele deger donen
 * karsilastirici ile sonuc duzgun dagilmaz. 4 sikli testte dogru cevap
 * %36 birinci sirada, %16 ucuncu sirada cikiyordu - yani ogrenci farkinda
 * olmadan sik pozisyonunu ezberleyebilir. Fisher-Yates her permutasyonu
 * esit olasilikla uretir.
 *
 * Girdiyi degistirmez, yeni dizi doner.
 */
export function shuffle(array) {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
