import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  Edit2, Trash2, Save, X, CheckCircle, Download, Copy, FileText,
  Search, SlidersHorizontal, ChevronLeft, ChevronRight, Sparkles, Table2,
  GripHorizontal, ClipboardCopy, ChevronsLeft, ChevronsRight,
} from 'lucide-react';
import { deleteWord, updateWord } from '../lib/db';
import { useWords } from '../lib/store';
import { SkeletonList } from './Skeleton';
import { localDateStr } from '../utils/localDate';
import { searchWords, hasExactMatch } from '../utils/search';
import { exportWordsToExcel, exportWordsToPdf } from '../utils/exportWords';
import { copyText } from '../utils/clipboard';
import { useToast } from './Toast';
import { useDil } from '../i18n';
import './WordList.css';

const CATEGORIES = ['Genel', 'Seyahat', 'Yiyecek/İçecek', 'Fiiller', 'Sıfatlar',
  'Zaman/Mekan', 'Meslekler', 'Aile/İnsanlar', 'Vücut/Sağlık', 'Ev/Eşyalar'];

/* label yerine dil acari: artikl adlari deyismir, "hamisi"/"artiklsiz" cevrilir */
const ARTICLES = ['all', 'der', 'die', 'das', 'none'];
const SORTS = ['newest', 'oldest', 'az', 'progress', 'mistakes'];
const PER_PAGE_SECIMLERI = [20, 50, 100];

/**
 * Sehifeleme ucun gorunecek nomreler: cari sehifenin etrafi + ilk/son,
 * arasinda uc noqte. Mes. 1 … 4 [5] 6 … 20
 */
function sehifeNomreleri(cari, toplam) {
  if (toplam <= 7) return Array.from({ length: toplam }, (_, i) => i + 1);
  const yaxin = new Set([1, toplam, cari, cari - 1, cari + 1]);
  if (cari <= 3) [2, 3, 4].forEach((n) => yaxin.add(n));
  if (cari >= toplam - 2) [toplam - 3, toplam - 2, toplam - 1].forEach((n) => yaxin.add(n));

  const siyahi = [...yaxin].filter((n) => n >= 1 && n <= toplam).sort((a, b) => a - b);
  const netice = [];
  let evvelki = 0;
  for (const n of siyahi) {
    // Araliqda cemi BIR sehife qalirsa '...' yerine onu gosteririk:
    // eyni yeri tutur, amma faydalidir (mes. 1 ... 3 yerine 1 2 3)
    if (evvelki && n - evvelki === 2) netice.push(evvelki + 1);
    else if (evvelki && n - evvelki > 2) netice.push('...');
    netice.push(n);
    evvelki = n;
  }
  return netice;
}

export default function WordList() {
  const { t } = useDil();
  const { notify, confirm } = useToast();

  const { words, loading, error: yukXetasi } = useWords();

  const [searchTerm, setSearchTerm] = useState('');
  const [filterArticle, setFilterArticle] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [showFilters, setShowFilters] = useState(false);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(() => {
    const s = Number(localStorage.getItem('listPerPage'));
    return PER_PAGE_SECIMLERI.includes(s) ? s : 20;
  });

  // Ornek cumle penceresi: {word, article, sentence, x, y}
  const [sentencePop, setSentencePop] = useState(null);
  const dragRef = useRef(null);

  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({
    word: '', translation: '', article: 'none', sentence: '',
    interval: 1, nextReviewStr: '', grammarInfo: '', category: ['Genel'],
  });

  /* Ixrac */
  const [showExport, setShowExport] = useState(false);
  const [exportFormat, setExportFormat] = useState('pdf');
  const [exportCategory, setExportCategory] = useState('all');
  const [exportColumns, setExportColumns] = useState({
    article: true, word: true, translation: true, sentence: true, grammarInfo: true, category: true,
  });
  const [pdfOrientation, setPdfOrientation] = useState('portrait');
  const [pdfTheme, setPdfTheme] = useState('purple');

  useEffect(() => {
    if (yukXetasi) notify(t('list.toast.loadError'), 'error');
  }, [yukXetasi, notify, t]);

  useEffect(() => { setPage(1); }, [searchTerm, filterArticle, filterCategory, sortBy, perPage]);
  useEffect(() => { localStorage.setItem('listPerPage', String(perPage)); }, [perPage]);

  /* ---------------- Suzgec + axtaris + siralama ---------------- */
  const filtered = useMemo(() => {
    let list = words;

    if (filterArticle !== 'all') list = list.filter((w) => (w.article || 'none') === filterArticle);

    if (filterCategory !== 'all') {
      list = list.filter((w) => Array.isArray(w.category)
        ? w.category.includes(filterCategory)
        : (w.category || 'Genel') === filterCategory);
    }

    // Axtaris hem suzur hem uygunluğa gore sıralayır
    if (searchTerm.trim()) return searchWords(list, searchTerm);

    const sorted = [...list];
    const prog = (w) => (w.interval && w.interval >= 10 ? 100 : !w.repetition ? 0 : Math.min(99, Math.round(((w.interval || 0) / 10) * 100)));
    switch (sortBy) {
      case 'oldest':   sorted.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt)); break;
      case 'az':       sorted.sort((a, b) => (a.word || '').localeCompare(b.word || '', 'de')); break;
      case 'progress': sorted.sort((a, b) => prog(a) - prog(b)); break;
      case 'mistakes': sorted.sort((a, b) => (b.mistakes || 0) - (a.mistakes || 0)); break;
      default:         sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
    return sorted;
  }, [words, filterArticle, filterCategory, searchTerm, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const pageItems = filtered.slice((page - 1) * perPage, page * perPage);

  /* Sehife deyisende yuxari qalxiriq - yoxsa istifadeci siyahinin ortasinda qalir */
  const sehifeyeGet = (n) => {
    const hedef = Math.min(Math.max(1, n), totalPages);
    if (hedef === page) return;
    setPage(hedef);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const yaklasikSonuc = searchTerm.trim() && filtered.length > 0 && !hasExactMatch(filtered, searchTerm);

  const sayim = useMemo(() => {
    const c = { der: 0, die: 0, das: 0 };
    words.forEach((w) => { if (c[w.article] !== undefined) c[w.article]++; });
    return c;
  }, [words]);

  const aktifSuzgecSayi = (filterArticle !== 'all' ? 1 : 0) + (filterCategory !== 'all' ? 1 : 0);

  /* ---------------- Emeliyyatlar ---------------- */
  const seviyye = (item) => {
    const learned = item.interval && item.interval >= 10;
    const pct = learned ? 100 : !item.repetition ? 0 : Math.min(99, Math.round(((item.interval || 0) / 10) * 100));
    let dateStr = '-';
    if (item.nextReview) {
      const d = new Date(item.nextReview);
      const bugun = new Date(); bugun.setHours(0, 0, 0, 0);
      const hedef = new Date(d); hedef.setHours(0, 0, 0, 0);
      const fark = Math.round((hedef - bugun) / 86400000);
      dateStr = fark <= 0 ? t('list.due.today')
        : fark === 1 ? t('list.due.tomorrow')
          : t('list.due.days', { n: fark });
    }
    return { pct, dateStr };
  };

  const handleDelete = async (id, word) => {
    const onay = await confirm({
      title: t('list.confirm.delete.title'),
      message: t('list.confirm.delete.message', { word }),
      confirmText: t('list.confirm.delete.button'), danger: true,
    });
    if (!onay) return;
    try {
      await deleteWord(id);
      notify(t('list.toast.deleted', { word }), 'success');
    } catch {
      notify(t('list.toast.deleteFail'), 'error');
    }
  };

  const handleEditClick = (w) => {
    setEditingId(w.id);
    let tarih = '';
    if (w.nextReview) {
      const d = new Date(w.nextReview);
      if (!isNaN(d.getTime())) tarih = localDateStr(d);
    }
    setEditForm({
      word: w.word, translation: w.translation, article: w.article || 'none',
      sentence: w.sentence || '', interval: w.interval || 1,
      nextReviewStr: tarih || localDateStr(), grammarInfo: w.grammarInfo || '',
      category: Array.isArray(w.category) ? w.category : [w.category || 'Genel'],
    });
  };

  const handleSaveEdit = async () => {
    if (!editForm.word.trim() || !editForm.translation.trim()) {
      notify(t('list.toast.emptyFields'), 'warning');
      return;
    }
    try {
      await updateWord(editingId, {
        word: editForm.word.trim(),
        translation: editForm.translation.trim(),
        article: editForm.article,
        sentence: editForm.sentence.trim(),
        interval: Number(editForm.interval),
        nextReview: new Date(editForm.nextReviewStr).toISOString(),
        grammarInfo: editForm.grammarInfo.trim(),
        category: editForm.category,
      });
      setEditingId(null);
      notify(t('list.toast.saved'), 'success');
    } catch {
      notify(t('list.toast.saveFail'), 'error');
    }
  };

  const handleMarkLearned = async (id, word) => {
    const onay = await confirm({
      title: t('list.confirm.learn.title'),
      message: t('list.confirm.learn.message', { word }),
      confirmText: t('list.confirm.learn.button'),
    });
    if (!onay) return;
    try {
      await updateWord(id, {
        interval: 10, repetition: 10, easeFactor: 2.6,
        nextReview: new Date(Date.now() + 10 * 86400000).toISOString(),
      });
      notify(t('list.toast.marked', { word }), 'success');
    } catch {
      notify(t('list.toast.markFail'), 'error');
    }
  };

  const handleCopy = async () => {
    if (filtered.length === 0) { notify(t('list.toast.copyEmpty'), 'warning'); return; }
    const ok = await copyText(filtered.map((w) => w.word).join(', '));
    notify(
      ok ? t('list.toast.copied', { n: filtered.length }) : t('list.toast.copyFail'),
      ok ? 'success' : 'error',
    );
  };

  /* ---------- Ornek cumle penceresi ---------- */
  const acCumle = (e, item) => {
    e.stopPropagation();
    const r = e.currentTarget.getBoundingClientRect();
    const en = 340;
    // Ekrandan tasmasin
    const x = Math.min(Math.max(12, r.left), window.innerWidth - en - 12);
    const y = Math.min(r.bottom + 8, window.innerHeight - 190);
    setSentencePop({
      word: item.word,
      article: item.article,
      translation: item.translation,
      sentence: item.sentence,
      x, y,
    });
  };

  const kopyalaCumle = async () => {
    if (!sentencePop) return;
    const ok = await copyText(sentencePop.sentence);
    notify(ok ? t('list.toast.sentenceCopied') : t('list.toast.copyFail'), ok ? 'success' : 'error');
  };

  /* Suruklemə.
     Hereket hadiselerini pencere yox, BUTUN SEHIFE dinleyir: eks halda kursor
     pencereden cixanda (mes. axtaris qutusunun ustune gelende) hadise pencereye
     catmir ve suruklemə qopurdu. */
  const surukle = useCallback((e) => {
    const d = dragRef.current;
    if (!d) return;
    e.preventDefault();
    const en = Math.min(340, window.innerWidth - 8);
    setSentencePop((p) => p && ({
      ...p,
      x: Math.min(Math.max(4, e.clientX - d.dx), window.innerWidth - en - 4),
      y: Math.min(Math.max(4, e.clientY - d.dy), window.innerHeight - 80),
    }));
  }, []);

  const surukleBitir = useCallback(() => {
    dragRef.current = null;
    window.removeEventListener('pointermove', surukle);
    window.removeEventListener('pointerup', surukleBitir);
    window.removeEventListener('pointercancel', surukleBitir);
    document.body.style.userSelect = '';
  }, [surukle]);

  const surukleBasla = (e) => {
    if (!sentencePop) return;
    e.preventDefault();
    dragRef.current = { dx: e.clientX - sentencePop.x, dy: e.clientY - sentencePop.y };
    window.addEventListener('pointermove', surukle);
    window.addEventListener('pointerup', surukleBitir);
    window.addEventListener('pointercancel', surukleBitir);
    document.body.style.userSelect = 'none';   // suruklerken metn secilmesin
  };

  // Bilesen bagilananda dinleyiciler qalmasin
  useEffect(() => surukleBitir, [surukleBitir]);

  // ESC ile bagla
  useEffect(() => {
    if (!sentencePop) return;
    const onKey = (ev) => ev.key === 'Escape' && setSentencePop(null);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [sentencePop]);

  const editFormChange = (e) => setEditForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const toggleEditCategory = (tag) => setEditForm((p) => ({
    ...p,
    category: p.category.includes(tag) ? p.category.filter((c) => c !== tag) : [...p.category, tag],
  }));

  const runExport = async () => {
    const ortak = { words, exportCategory, exportColumns, notify, t, onDone: () => setShowExport(false) };
    try {
      if (exportFormat === 'excel') await exportWordsToExcel(ortak);
      else await exportWordsToPdf({ ...ortak, pdfOrientation, pdfTheme });
    } catch (err) {
      console.error(err);
      notify(t('export.fail'), 'error');
    }
  };

  const temizleSuzgec = () => {
    setFilterArticle('all'); setFilterCategory('all'); setSearchTerm('');
  };

  /* ---------------- Ekranlar ---------------- */
  if (loading) return <SkeletonList rows={9} />;

  if (words.length === 0) {
    return (
      <div className="wl-blank">
        <Table2 size={52} style={{ opacity: 0.4, marginBottom: '1rem' }} />
        <h3>{t('list.empty.title')}</h3>
        <p>{t('list.empty.text')}</p>
      </div>
    );
  }

  return (
    <div className="wl">
      {/* ================= BASLIQ ================= */}
      <div className="wl-head">
        <div>
          <h2 className="wl-title">{t('list.title')}</h2>
          <p className="wl-sub">
            {t('list.count', { n: words.length })}
            <span className="wl-dot" />
            <span className="wl-art-count der">der {sayim.der}</span>
            <span className="wl-art-count die">die {sayim.die}</span>
            <span className="wl-art-count das">das {sayim.das}</span>
          </p>
        </div>

        <div className="wl-head-actions">
          <button className="wl-btn" onClick={handleCopy} title={t('list.copy.title')}>
            <Copy size={15} /><span>{t('list.copy')}</span>
          </button>
          <button className="wl-btn wl-btn-accent" onClick={() => setShowExport(true)}>
            <Download size={15} /><span>{t('list.export')}</span>
          </button>
        </div>
      </div>

      {/* ================= AXTARIS ================= */}
      <div className="wl-search-row">
        <div className="wl-search">
          <Search size={17} />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={t('list.search.placeholder')}
            autoComplete="off"
            spellCheck="false"
          />
          {searchTerm && (
            <button className="wl-search-clear" onClick={() => setSearchTerm('')} title={t('list.search.clear')}>
              <X size={15} />
            </button>
          )}
        </div>

        <button
          className={`wl-btn wl-filter-toggle ${showFilters ? 'is-open' : ''} ${aktifSuzgecSayi ? 'has-active' : ''}`}
          onClick={() => setShowFilters((v) => !v)}
        >
          <SlidersHorizontal size={15} />
          <span>{t('list.filter')}</span>
          {aktifSuzgecSayi > 0 && <span className="wl-filter-count">{aktifSuzgecSayi}</span>}
        </button>
      </div>

      {/* ================= SUZGECLER ================= */}
      {showFilters && (
        <div className="wl-filters">
          <div className="wl-filter-group">
            <span className="wl-filter-label">{t('list.filter.article')}</span>
            <div className="wl-chips">
              {ARTICLES.map((a) => (
                <button
                  key={a}
                  className={`wl-chip wl-chip-${a} ${filterArticle === a ? 'is-on' : ''}`}
                  onClick={() => setFilterArticle(a)}
                >
                  {a === 'all' ? t('list.all') : a === 'none' ? t('list.article.none') : a}
                </button>
              ))}
            </div>
          </div>

          <div className="wl-filter-group">
            <span className="wl-filter-label">{t('list.filter.category')}</span>
            <div className="wl-chips">
              <button
                className={`wl-chip ${filterCategory === 'all' ? 'is-on' : ''}`}
                onClick={() => setFilterCategory('all')}
              >
                {t('list.all')}
              </button>
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  className={`wl-chip ${filterCategory === c ? 'is-on' : ''}`}
                  onClick={() => setFilterCategory(c)}
                >
                  {t(`cat.${c}`)}
                </button>
              ))}
            </div>
          </div>

          <div className="wl-filter-group">
            <span className="wl-filter-label">{t('list.filter.sort')}</span>
            <div className="wl-chips">
              {SORTS.map((id) => (
                <button
                  key={id}
                  className={`wl-chip ${sortBy === id ? 'is-on' : ''} ${searchTerm.trim() ? 'is-muted' : ''}`}
                  onClick={() => setSortBy(id)}
                  title={searchTerm.trim() ? t('list.sort.searchNote') : undefined}
                >
                  {t(`list.sort.${id}`)}
                </button>
              ))}
            </div>
          </div>

          {aktifSuzgecSayi > 0 && (
            <button className="wl-clear-filters" onClick={temizleSuzgec}>
              <X size={13} /> {t('list.filters.clear')}
            </button>
          )}
        </div>
      )}

      {/* ================= NETICE ZOLAGI ================= */}
      <div className="wl-result-bar">
        <span>
          <strong>{filtered.length}</strong> {t('list.unit')}
          {searchTerm.trim() && <span className="wl-result-q"> · “{searchTerm}”</span>}
        </span>
        {yaklasikSonuc && (
          <span className="wl-approx"><Sparkles size={13} /> {t('list.approx')}</span>
        )}
      </div>

      {/* ================= LISTE ================= */}
      {filtered.length === 0 ? (
        <div className="wl-blank">
          <h3>{t('list.noResult.title')}</h3>
          <p>{t('list.noResult.text')}</p>
          <button className="wl-btn" onClick={temizleSuzgec}>{t('list.filters.clear')}</button>
        </div>
      ) : (
        <>
          {/* ---------- MASAUSTU: cedvel ---------- */}
          <div className="wl-table-wrap">
            <table className="wl-table">
              <thead>
                <tr>
                  <th className="wl-c-art">{t('list.col.article')}</th>
                  <th>{t('list.col.word')}</th>
                  <th>{t('list.col.translation')}</th>
                  <th className="wl-c-tag">{t('list.col.tags')}</th>
                  <th className="wl-c-prog">{t('list.col.progress')}</th>
                  <th className="wl-c-sen">{t('list.col.sentence')}</th>
                  <th className="wl-c-act"></th>
                </tr>
              </thead>
              <tbody>
                {pageItems.map((item) => {
                  const { pct, dateStr } = seviyye(item);
                  const duzenlemede = editingId === item.id;

                  if (duzenlemede) {
                    return (
                      <tr key={item.id} className="wl-row is-editing">
                        <td colSpan={7}>
                          <EditForm
                            form={editForm}
                            onChange={editFormChange}
                            onToggleCategory={toggleEditCategory}
                            onSave={handleSaveEdit}
                            onCancel={() => setEditingId(null)}
                          />
                        </td>
                      </tr>
                    );
                  }

                  return (
                    <tr key={item.id} className="wl-row">
                      <td className="wl-c-art">
                        {item.article !== 'none'
                          ? <span className={`wl-art ${item.article}`}>{item.article}</span>
                          : <span className="wl-art-empty">—</span>}
                      </td>
                      <td>
                        <span className="wl-word">{item.word}</span>
                        {item.grammarInfo && <span className="wl-grammar">{item.grammarInfo}</span>}
                      </td>
                      <td className="wl-tr">{item.translation}</td>
                      <td className="wl-c-tag">
                        <div className="wl-tags">
                          {(Array.isArray(item.category) ? item.category : [item.category || 'Genel']).map((c) => (
                            <span className="wl-tag" key={c}>{t(`cat.${c}`)}</span>
                          ))}
                        </div>
                      </td>
                      <td className="wl-c-prog">
                        <div className="wl-prog">
                          <div className="wl-prog-track"><div className="wl-prog-fill" style={{ width: `${pct}%` }} /></div>
                          <span className="wl-prog-meta">%{pct} · {dateStr}</span>
                        </div>
                      </td>
                      <td className="wl-c-sen">
                        {item.sentence ? (
                          <button
                            className="wl-sen wl-sen-btn"
                            onClick={(e) => acCumle(e, item)}
                            title={t('list.sentence.show')}
                          >
                            {item.sentence}
                          </button>
                        ) : <span className="wl-sen">—</span>}
                      </td>
                      <td className="wl-c-act">
                        <div className="wl-actions">
                          {pct < 100 && (
                            <button className="wl-ico ok" onClick={() => handleMarkLearned(item.id, item.word)} title={t('list.action.learned')}>
                              <CheckCircle size={16} />
                            </button>
                          )}
                          <button className="wl-ico" onClick={() => handleEditClick(item)} title={t('list.action.edit')}>
                            <Edit2 size={16} />
                          </button>
                          <button className="wl-ico danger" onClick={() => handleDelete(item.id, item.word)} title={t('list.action.delete')}>
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* ---------- MOBIL: kart siyahisi ---------- */}
          <div className="wl-cards">
            {pageItems.map((item) => {
              const { pct, dateStr } = seviyye(item);

              if (editingId === item.id) {
                return (
                  <div className="wl-card is-editing" key={item.id}>
                    <EditForm
                      form={editForm}
                      onChange={editFormChange}
                      onToggleCategory={toggleEditCategory}
                      onSave={handleSaveEdit}
                      onCancel={() => setEditingId(null)}
                    />
                  </div>
                );
              }

              return (
                <div className="wl-card" key={item.id}>
                  <div className="wl-card-top">
                    <div className="wl-card-word">
                      {item.article !== 'none' && <span className={`wl-art ${item.article}`}>{item.article}</span>}
                      <span className="wl-word">{item.word}</span>
                    </div>
                    <div className="wl-actions">
                      {pct < 100 && (
                        <button className="wl-ico ok" onClick={() => handleMarkLearned(item.id, item.word)} aria-label={t('list.action.learned')}>
                          <CheckCircle size={17} />
                        </button>
                      )}
                      <button className="wl-ico" onClick={() => handleEditClick(item)} aria-label={t('list.action.edit')}>
                        <Edit2 size={17} />
                      </button>
                      <button className="wl-ico danger" onClick={() => handleDelete(item.id, item.word)} aria-label={t('list.action.delete')}>
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </div>

                  <div className="wl-card-tr">{item.translation}</div>
                  {item.grammarInfo && <div className="wl-grammar">{item.grammarInfo}</div>}
                  {item.sentence && (
                    <button className="wl-card-sen wl-sen-btn" onClick={(e) => acCumle(e, item)}>
                      {item.sentence}
                    </button>
                  )}

                  <div className="wl-card-foot">
                    <div className="wl-tags">
                      {(Array.isArray(item.category) ? item.category : [item.category || 'Genel']).map((c) => (
                        <span className="wl-tag" key={c}>{t(`cat.${c}`)}</span>
                      ))}
                    </div>
                    <span className="wl-prog-meta">%{pct} · {dateStr}</span>
                  </div>
                  <div className="wl-prog-track"><div className="wl-prog-fill" style={{ width: `${pct}%` }} /></div>
                </div>
              );
            })}
          </div>

          {/* ---------- SEHIFELEME ---------- */}
          {/* ---------- SEHIFELEME ---------- */}
          {filtered.length > PER_PAGE_SECIMLERI[0] && (
            <nav className="wl-pager" aria-label={t('list.page.aria')}>
              <span className="wl-pager-range">
                {t('list.page.range', {
                  a: (page - 1) * perPage + 1,
                  b: Math.min(page * perPage, filtered.length),
                  n: filtered.length,
                })}
              </span>

              {totalPages > 1 && (
                <div className="wl-pager-ctrl">
                  <button
                    className="wl-pager-arrow" disabled={page === 1}
                    onClick={() => sehifeyeGet(1)} title={t('list.page.first')}
                  >
                    <ChevronsLeft size={16} />
                  </button>
                  <button
                    className="wl-pager-arrow" disabled={page === 1}
                    onClick={() => sehifeyeGet(page - 1)} title={t('list.page.prev')}
                  >
                    <ChevronLeft size={16} />
                  </button>

                  <div className="wl-pager-nums">
                    {sehifeNomreleri(page, totalPages).map((n, i) => (
                      n === '...'
                        ? <span key={`gap${i}`} className="wl-pager-gap">…</span>
                        : (
                          <button
                            key={n}
                            className={`wl-pager-num ${n === page ? 'is-on' : ''}`}
                            onClick={() => sehifeyeGet(n)}
                            title={t('list.page.goto', { n })}
                            aria-current={n === page ? 'page' : undefined}
                          >
                            {n}
                          </button>
                        )
                    ))}
                  </div>

                  <button
                    className="wl-pager-arrow" disabled={page === totalPages}
                    onClick={() => sehifeyeGet(page + 1)} title={t('list.page.next')}
                  >
                    <ChevronRight size={16} />
                  </button>
                  <button
                    className="wl-pager-arrow" disabled={page === totalPages}
                    onClick={() => sehifeyeGet(totalPages)} title={t('list.page.last')}
                  >
                    <ChevronsRight size={16} />
                  </button>
                </div>
              )}

              <label className="wl-pager-size">
                <span>{t('list.page.perPage')}</span>
                <select value={perPage} onChange={(ev) => setPerPage(Number(ev.target.value))}>
                  {PER_PAGE_SECIMLERI.map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
              </label>
            </nav>
          )}
        </>
      )}

      {/* ================= ORNEK CUMLE PENCERESI ================= */}
      {sentencePop && (
        <div
          className="wl-pop"
          style={{ left: sentencePop.x, top: sentencePop.y }}
          role="dialog"
        >
          <div className="wl-pop-head" onPointerDown={surukleBasla} title={t('list.pop.drag')}>
            <GripHorizontal size={15} className="wl-pop-grip" />
            <span className="wl-pop-word">
              {sentencePop.article !== 'none' && (
                <span className={`wl-art ${sentencePop.article}`}>{sentencePop.article}</span>
              )}
              {sentencePop.word}
            </span>
            <button className="wl-ico" onClick={() => setSentencePop(null)} aria-label={t('list.pop.close')}>
              <X size={15} />
            </button>
          </div>

          <p className="wl-pop-tr">{sentencePop.translation}</p>
          <p className="wl-pop-sen">{sentencePop.sentence}</p>

          <div className="wl-pop-foot">
            <button className="wl-btn" onClick={kopyalaCumle}>
              <ClipboardCopy size={14} /> {t('list.pop.copy')}
            </button>
          </div>
        </div>
      )}

      {/* ================= IXRAC PENCERESI ================= */}
      {showExport && (
        <div className="wl-modal-scrim" onClick={() => setShowExport(false)}>
          <div className="wl-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <div className="wl-modal-head">
              <h3>{t('export.title')}</h3>
              <button className="wl-ico" onClick={() => setShowExport(false)} aria-label={t('export.close')}><X size={18} /></button>
            </div>

            <div className="wl-seg">
              <button className={exportFormat === 'pdf' ? 'is-on' : ''} onClick={() => setExportFormat('pdf')}>
                <FileText size={15} /> PDF
              </button>
              <button className={exportFormat === 'excel' ? 'is-on' : ''} onClick={() => setExportFormat('excel')}>
                <Table2 size={15} /> Excel
              </button>
            </div>

            <label className="wl-field">
              <span>{t('export.category')}</span>
              <select value={exportCategory} onChange={(ev) => setExportCategory(ev.target.value)}>
                <option value="all">{t('export.allCategories')}</option>
                {CATEGORIES.map((c) => <option key={c} value={c}>{t(`cat.${c}`)}</option>)}
              </select>
            </label>

            <div className="wl-field">
              <span>{t('export.columns')}</span>
              <div className="wl-chips">
                {[
                  ['article', 'article'], ['word', 'word'], ['translation', 'translation'],
                  ['sentence', 'sentence'], ['grammarInfo', 'grammar'], ['category', 'category'],
                ].map(([k, acar]) => (
                  <button
                    key={k}
                    className={`wl-chip ${exportColumns[k] ? 'is-on' : ''}`}
                    onClick={() => setExportColumns((p) => ({ ...p, [k]: !p[k] }))}
                  >
                    {t(`export.col.${acar}`)}
                  </button>
                ))}
              </div>
            </div>

            {exportFormat === 'pdf' && (
              <>
                <div className="wl-field">
                  <span>{t('export.orientation')}</span>
                  <div className="wl-chips">
                    <button className={`wl-chip ${pdfOrientation === 'portrait' ? 'is-on' : ''}`} onClick={() => setPdfOrientation('portrait')}>{t('export.portrait')}</button>
                    <button className={`wl-chip ${pdfOrientation === 'landscape' ? 'is-on' : ''}`} onClick={() => setPdfOrientation('landscape')}>{t('export.landscape')}</button>
                  </div>
                </div>
                <div className="wl-field">
                  <span>{t('export.theme')}</span>
                  <div className="wl-chips">
                    {['purple', 'blue', 'green', 'dark'].map((k) => (
                      <button key={k} className={`wl-chip ${pdfTheme === k ? 'is-on' : ''}`} onClick={() => setPdfTheme(k)}>{t(`export.theme.${k}`)}</button>
                    ))}
                  </div>
                </div>
              </>
            )}

            <div className="wl-modal-foot">
              <button className="wl-btn" onClick={() => setShowExport(false)}>{t('export.cancel')}</button>
              <button className="wl-btn wl-btn-accent" onClick={runExport}>
                <Download size={15} /> {t('export.download')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------- Duzenleme formu (masaustu ve mobilde eyni) ---------------- */
function EditForm({ form, onChange, onToggleCategory, onSave, onCancel }) {
  const { t } = useDil();
  return (
    <div className="wl-edit">
      <div className="wl-edit-grid">
        <label className="wl-field">
          <span>{t('list.edit.article')}</span>
          <select name="article" value={form.article} onChange={onChange}>
            <option value="none">{t('list.edit.none')}</option>
            <option value="der">der</option>
            <option value="die">die</option>
            <option value="das">das</option>
          </select>
        </label>

        <label className="wl-field">
          <span>{t('list.edit.word')}</span>
          <input name="word" value={form.word} onChange={onChange} />
        </label>

        <label className="wl-field">
          <span>{t('list.edit.translation')}</span>
          <input name="translation" value={form.translation} onChange={onChange} />
        </label>

        <label className="wl-field">
          <span>{t('list.edit.grammar')}</span>
          <input name="grammarInfo" value={form.grammarInfo} onChange={onChange} />
        </label>

        <label className="wl-field wl-field-wide">
          <span>{t('list.edit.sentence')}</span>
          <input name="sentence" value={form.sentence} onChange={onChange} />
        </label>

        <label className="wl-field">
          <span>{t('list.edit.interval')}</span>
          <input name="interval" type="number" min="1" value={form.interval} onChange={onChange} />
        </label>

        <label className="wl-field">
          <span>{t('list.edit.nextReview')}</span>
          <input name="nextReviewStr" type="date" value={form.nextReviewStr} onChange={onChange} />
        </label>
      </div>

      <div className="wl-field">
        <span>{t('list.edit.tags')}</span>
        <div className="wl-chips">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              className={`wl-chip ${form.category.includes(c) ? 'is-on' : ''}`}
              onClick={() => onToggleCategory(c)}
            >
              {t(`cat.${c}`)}
            </button>
          ))}
        </div>
      </div>

      <div className="wl-edit-foot">
        <button className="wl-btn" onClick={onCancel}><X size={15} /> {t('list.edit.cancel')}</button>
        <button className="wl-btn wl-btn-accent" onClick={onSave}><Save size={15} /> {t('list.edit.save')}</button>
      </div>
    </div>
  );
}
