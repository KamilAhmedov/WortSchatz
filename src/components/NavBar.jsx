import { useState, useRef, useLayoutEffect, useEffect, useCallback } from 'react';
import {
  BookOpen, PlusCircle, List, BarChart2, Gamepad2,
  PieChart, Settings as SettingsIcon, MoreHorizontal, LogOut,
  Languages, ChevronDown, Check,
} from 'lucide-react';
import { useDil, DILLER } from '../i18n';
import './NavBar.css';

/**
 * Sekmeler. `primary: true` olanlar mobilde alt cubuqda gorunur,
 * qalanlari "Daha çox" panelinden acilir.
 */
export const TABS = [
  { id: 'review',     Icon: BookOpen,     primary: true },
  { id: 'list',       Icon: List,         primary: true },
  { id: 'add',        Icon: PlusCircle,   primary: true },
  { id: 'practice',   Icon: Gamepad2,     primary: true },
  { id: 'dashboard',  Icon: BarChart2 },
  { id: 'statistics', Icon: PieChart },
  { id: 'settings',   Icon: SettingsIcon },
];

const PRIMARY = TABS.filter((t) => t.primary);
const SECONDARY = TABS.filter((t) => !t.primary);

export default function NavBar({ activeTab, onChange, onLogout }) {
  const { t, dil, setDil } = useDil();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [dilAcik, setDilAcik] = useState(false);
  const dilRef = useRef(null);
  const [line, setLine] = useState({ left: 0, width: 0, ready: false });
  const trackRef = useRef(null);
  const btnRefs = useRef({});

  const secondaryActive = SECONDARY.some((t) => t.id === activeTab);
  const aktivDil = DILLER.find((d) => d.id === dil) || DILLER[0];

  /* --- Aktiv sekmenin altindaki suruşen xett --- */
  const olcXett = useCallback(() => {
    const el = btnRefs.current[activeTab];
    const track = trackRef.current;
    if (!el || !track) return;
    const a = el.getBoundingClientRect();
    const b = track.getBoundingClientRect();
    setLine({ left: a.left - b.left + track.scrollLeft, width: a.width, ready: true });
  }, [activeTab]);

  /* Dil deyisende sekme yazilari (ve enleri) deyisir. Olcunu HEMIN kadrda
     goturmek kohne eni verirdi - xett bir anliq sehv yerde qalirdi.
     Brauzer yeni yazini yerlesdirdikden sonra olcuruk. */
  useLayoutEffect(() => {
    olcXett();
    const kadr = requestAnimationFrame(olcXett);
    return () => cancelAnimationFrame(kadr);
  }, [olcXett, dil]);

  useEffect(() => {
    const onResize = () => olcXett();
    window.addEventListener('resize', onResize);
    document.fonts?.ready?.then(olcXett).catch(() => {});
    return () => window.removeEventListener('resize', onResize);
  }, [olcXett]);

  /* --- Mobil panel --- */
  useEffect(() => {
    if (!sheetOpen) return;
    const onKey = (e) => e.key === 'Escape' && setSheetOpen(false);
    document.addEventListener('keydown', onKey);
    const onceki = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = onceki;
    };
  }, [sheetOpen]);

  /* Menyu kenara toxunanda ve ya Escape ile baglanir */
  useEffect(() => {
    if (!dilAcik) return undefined;
    const kenara = (e) => { if (!dilRef.current?.contains(e.target)) setDilAcik(false); };
    const dugme = (e) => { if (e.key === 'Escape') setDilAcik(false); };
    document.addEventListener('pointerdown', kenara);
    document.addEventListener('keydown', dugme);
    return () => {
      document.removeEventListener('pointerdown', kenara);
      document.removeEventListener('keydown', dugme);
    };
  }, [dilAcik]);

  const dilSec = (id) => { setDil(id); setDilAcik(false); };

  const sec = (id) => { onChange(id); setSheetOpen(false); };

  return (
    <>
      {/* ============ UST SABIT CUBUQ ============ */}
      <header className="nv-top">
        <div className="nv-top-inner">
          <button className="nv-brand" onClick={() => onChange('review')} title="WortSchatz">
            <span className="nv-brand-mark">W</span>
            <span className="nv-brand-text">WortSchatz</span>
          </button>

          {/* Masaustu sekmeleri */}
          <nav className="nv-track" ref={trackRef} aria-label={t('nav.sections')}>
            <span
              className={`nv-line ${line.ready ? 'is-ready' : ''}`}
              style={{ transform: `translateX(${line.left}px)`, width: `${line.width}px` }}
              aria-hidden="true"
            />
            {TABS.map(({ id, Icon }) => (
              <button
                key={id}
                ref={(el) => { btnRefs.current[id] = el; }}
                className={`nv-link ${activeTab === id ? 'is-active' : ''}`}
                onClick={() => onChange(id)}
                title={t(`nav.${id}.full`)}
                aria-current={activeTab === id ? 'page' : undefined}
              >
                <Icon size={16} strokeWidth={2} className="nv-link-icon" />
                <span>{t(`nav.${id}`)}</span>
              </button>
            ))}
          </nav>

          <div className="nv-right">
            {/* Dil secicisi - hər iki dil hər zaman gorunur, bir toxunusla deyisir */}
            {/* Dil - kompakt acilan menyu */}
            <div className={`nv-lang ${dilAcik ? 'is-open' : ''}`} ref={dilRef}>
              <button
                className="nv-lang-trigger"
                onClick={() => setDilAcik((v) => !v)}
                title={t('nav.language')}
                aria-haspopup="listbox"
                aria-expanded={dilAcik}
              >
                <Languages size={15} />
                <span className="nv-lang-kod">{aktivDil.qisa}</span>
                <ChevronDown size={13} className="nv-lang-chev" />
              </button>

              <div className="nv-lang-menu" role="listbox" aria-label={t('nav.language')}>
                {DILLER.map((d, i) => (
                  <button
                    key={d.id}
                    role="option"
                    aria-selected={dil === d.id}
                    className={`nv-lang-item ${dil === d.id ? 'is-on' : ''}`}
                    style={{ '--i': i }}
                    onClick={() => dilSec(d.id)}
                    tabIndex={dilAcik ? 0 : -1}
                  >
                    <span className="nv-lang-item-kod">{d.qisa}</span>
                    <span className="nv-lang-item-ad">{d.ad}</span>
                    {dil === d.id && <Check size={14} className="nv-lang-tick" />}
                  </button>
                ))}
              </div>
            </div>

            <button className="nv-exit" onClick={onLogout} title={t('nav.logout.title')}>
              <LogOut size={17} strokeWidth={2} />
              <span>{t('nav.logout')}</span>
            </button>
          </div>
        </div>
      </header>

      {/* ============ MOBIL ALT CUBUQ (kare secim) ============ */}
      <nav className="nv-bottom" aria-label={t('nav.sections')}>
        {PRIMARY.map(({ id, Icon }) => (
          <button
            key={id}
            className={`nv-cell ${activeTab === id ? 'is-active' : ''}`}
            onClick={() => sec(id)}
            aria-current={activeTab === id ? 'page' : undefined}
          >
            <Icon size={20} strokeWidth={2} />
            <span>{t(`nav.${id}`)}</span>
          </button>
        ))}

        <button
          className={`nv-cell nv-more ${secondaryActive ? 'is-active' : ''} ${sheetOpen ? 'is-open' : ''}`}
          onClick={() => setSheetOpen((v) => !v)}
          aria-expanded={sheetOpen}
          aria-haspopup="menu"
        >
          <MoreHorizontal size={20} strokeWidth={2} />
          <span>{t('nav.more')}</span>
        </button>
      </nav>

      {/* ============ "DAHA COX" PANELI ============ */}
      <div
        className={`nv-scrim ${sheetOpen ? 'is-open' : ''}`}
        onClick={() => setSheetOpen(false)}
        aria-hidden="true"
      />
      <div className={`nv-sheet ${sheetOpen ? 'is-open' : ''}`} role="menu" aria-hidden={!sheetOpen}>
        <div className="nv-sheet-grip" />
        <div className="nv-sheet-grid">
          {SECONDARY.map(({ id, Icon }, i) => (
            <button
              key={id}
              role="menuitem"
              className={`nv-sheet-cell ${activeTab === id ? 'is-active' : ''}`}
              style={{ '--i': i }}
              onClick={() => sec(id)}
              tabIndex={sheetOpen ? 0 : -1}
            >
              <Icon size={21} strokeWidth={2} />
              <span>{t(`nav.${id}.full`)}</span>
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
