/**
 * Yerel saate gore YYYY-MM-DD uretir.
 *
 * NEDEN: `new Date().toISOString().split('T')[0]` UTC'ye cevirir. Baki UTC+4
 * oldugu icin gece 00:00 - 04:00 arasi yapilan tekrarlar BIR ONCEKI gune
 * yazilirdi; gunluk istatistik ve calisma serisi bu yuzden kayiyordu.
 */
export function localDateStr(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
