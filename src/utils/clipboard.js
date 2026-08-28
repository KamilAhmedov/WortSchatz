/**
 * Panoya kopyalama.
 *
 * `navigator.clipboard` bezen isləmir: sened fokusda deyilse, icaze verilmeyibse
 * ve ya kohne brauzerlerde. Bu hallarda gizli bir textarea ustunden kohne
 * usulla (execCommand) kopyalanir.
 */
export async function copyText(text) {
  if (!text) return false;

  // 1) Muasir API
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // asagidaki ehtiyat usula kec
  }

  // 2) Ehtiyat: gizli textarea + execCommand
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, ta.value.length);
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}
