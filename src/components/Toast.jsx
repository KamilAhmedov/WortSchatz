import {
  createContext, useContext, useState, useCallback, useRef, useEffect,
} from 'react';
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from 'lucide-react';
import { useDil } from '../i18n';
import './Toast.css';

/**
 * Tetbiq ici bildiris ve tesdiq sistemi.
 * Brauzerin alert() / confirm() pencerelerinin yerini tutur.
 *
 * Bildirisler:
 *   - yumsaq siçrayisla gelir, baglananda geriye suzulur
 *   - altdaki incə zolaq nə qeder qalacagini gosterir
 *   - ustune gelende (hover/fokus) sayğac DAYANIR - uzun mesaji
 *     oxumaga macal olur
 */
const ToastContext = createContext(null);

const ICONS = {
  success: CheckCircle2,
  error: XCircle,
  warning: AlertTriangle,
  info: Info,
};

const CIXIS_MUDDETI = 260;   // baglama animasiyasi (CSS ile eyni olmalidir)

export function ToastProvider({ children }) {
  const { t } = useDil();

  const [toasts, setToasts] = useState([]);
  const [confirmState, setConfirmState] = useState(null);
  const nextId = useRef(1);

  /* id -> { timer, qalan, baslangic } */
  const sayğaclar = useRef(new Map());

  const temizle = useCallback((id) => {
    const s = sayğaclar.current.get(id);
    if (s?.timer) clearTimeout(s.timer);
    sayğaclar.current.delete(id);
  }, []);

  /** Once cixis animasiyasi, sonra siyahidan silinir */
  const dismiss = useCallback((id) => {
    temizle(id);
    setToasts((list) => list.map((x) => (x.id === id ? { ...x, cixir: true } : x)));
    setTimeout(() => {
      setToasts((list) => list.filter((x) => x.id !== id));
    }, CIXIS_MUDDETI);
  }, [temizle]);

  const sayğacQur = useCallback((id, muddet) => {
    if (muddet <= 0) return;
    const timer = setTimeout(() => dismiss(id), muddet);
    sayğaclar.current.set(id, { timer, qalan: muddet, baslangic: Date.now() });
  }, [dismiss]);

  const notify = useCallback((message, type = 'info', duration = 3500) => {
    const id = nextId.current++;
    setToasts((list) => [...list, { id, message, type, duration, cixir: false }]);
    sayğacQur(id, duration);
    return id;
  }, [sayğacQur]);

  /* Ustune gelende sayğac dayanir, ayrilanda qaldigi yerden davam edir */
  const dayandir = (id) => {
    const s = sayğaclar.current.get(id);
    if (!s?.timer) return;
    clearTimeout(s.timer);
    s.qalan -= Date.now() - s.baslangic;
    s.timer = null;
  };

  const davamEt = (id) => {
    const s = sayğaclar.current.get(id);
    if (!s || s.timer) return;
    sayğacQur(id, Math.max(400, s.qalan));
  };

  /* Bilesen bagilananda acig sayğac qalmasin */
  useEffect(() => {
    const anbar = sayğaclar.current;
    return () => { anbar.forEach((s) => s.timer && clearTimeout(s.timer)); anbar.clear(); };
  }, []);

  /** Promise donen tesdiq penceresi: `if (await confirm({...}))` */
  const confirm = useCallback(({ title, message, confirmText, cancelText, danger = false }) => (
    new Promise((resolve) => {
      setConfirmState({
        title,
        message,
        confirmText: confirmText || t('toast.yes'),
        cancelText: cancelText || t('toast.cancel'),
        danger,
        resolve,
      });
    })
  ), [t]);

  const closeConfirm = useCallback((answer) => {
    setConfirmState((s) => {
      if (s) s.resolve(answer);
      return null;
    });
  }, []);

  /* Tesdiq penceresi Escape ile baglanir */
  useEffect(() => {
    if (!confirmState) return undefined;
    const onKey = (ev) => { if (ev.key === 'Escape') closeConfirm(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [confirmState, closeConfirm]);

  return (
    <ToastContext.Provider value={{ notify, confirm }}>
      {children}

      <div className="toast-stack" role="status" aria-live="polite">
        {toasts.map((x) => {
          const Icon = ICONS[x.type] || Info;
          return (
            <div
              key={x.id}
              className={`toast toast-${x.type} ${x.cixir ? 'is-leaving' : ''}`}
              onMouseEnter={() => dayandir(x.id)}
              onMouseLeave={() => davamEt(x.id)}
              onFocus={() => dayandir(x.id)}
              onBlur={() => davamEt(x.id)}
            >
              <span className="toast-icon-wrap"><Icon size={17} /></span>
              <span className="toast-message">{x.message}</span>
              <button className="toast-close" onClick={() => dismiss(x.id)} aria-label={t('toast.close')}>
                <X size={15} />
              </button>

              {x.duration > 0 && (
                <span
                  className="toast-bar"
                  style={{ animationDuration: `${x.duration}ms` }}
                  aria-hidden="true"
                />
              )}
            </div>
          );
        })}
      </div>

      {confirmState && (
        <div className="confirm-overlay" onClick={() => closeConfirm(false)}>
          <div className="confirm-box" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <span className={`confirm-icon ${confirmState.danger ? 'is-danger' : ''}`}>
              {confirmState.danger ? <AlertTriangle size={20} /> : <Info size={20} />}
            </span>

            {confirmState.title && <h3 className="confirm-title">{confirmState.title}</h3>}
            <p className="confirm-message">{confirmState.message}</p>

            <div className="confirm-actions">
              <button className="confirm-btn cancel" onClick={() => closeConfirm(false)}>
                {confirmState.cancelText}
              </button>
              <button
                className={`confirm-btn ${confirmState.danger ? 'danger' : 'primary'}`}
                onClick={() => closeConfirm(true)}
                autoFocus
              >
                {confirmState.confirmText}
              </button>
            </div>
          </div>
        </div>
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast yalnız ToastProvider içində işlənə bilər');
  return ctx;
}
