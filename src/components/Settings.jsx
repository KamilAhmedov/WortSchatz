/**
 * Ayarlar sehifesi.
 *
 * Iki bolme:
 *   1. API acarlari - istifadeci oz acarlarini yazir, yalniz brauzerde saxlanir.
 *   2. Yapay zeka - HER IS ucun ayrica provayder + model secilir
 *      (soz elave etme, gunun hekayesi, mesq, sohbet asistani).
 *      Evvel bu secimler dord ayri yerde idi; indi hamisi buradadir.
 *
 * Acar deyisiklikleri "Yadda saxla" ile tesdiqlenir; AI is teyinatlari ise
 * derhal tetbiq olunur (acig olan sohbet paneli de ani yenilenir).
 */

import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Save, Key, Cpu, Eye, EyeOff, ExternalLink, ShieldCheck,
  Check, AlertTriangle, Volume2, Loader2, RotateCw, Sparkles,
} from 'lucide-react';
import { speakWithElevenLabs } from '../utils/speech';
import { listModels, modelKeyfiyyeti } from '../lib/aiClient';
import { AI_ISLERI, PROVAYDERLER, isiOxu, isiYaz } from '../lib/aiTasks';
import { API_SERVICES, getApiKey, setApiKey as storeApiKey } from '../lib/apiKeys';
import { useToast } from './Toast';
import { useDil } from '../i18n';
import './Settings.css';

const SERVISLER = Object.keys(API_SERVICES);
const bosAcarlar = () => Object.fromEntries(SERVISLER.map((s) => [s, '']));
const oxunanAcarlar = () => Object.fromEntries(SERVISLER.map((s) => [s, getApiKey(s)]));

/* ---------------- Kicik parcalar ---------------- */

/** Zeka/suret gostericisi: 5 noqteden necesi doludur. */
function Noqteler({ deyer, etiket }) {
  return (
    <span className="st-dots" title={`${etiket}: ${deyer}/5`}>
      <em>{etiket}</em>
      {[1, 2, 3, 4, 5].map((n) => <i key={n} className={n <= deyer ? 'on' : ''} />)}
    </span>
  );
}

function ModelKarti({ model, secili, sec, enAgilli }) {
  const { t } = useDil();
  const k = modelKeyfiyyeti(model.id);

  return (
    <button
      type="button"
      className={`st-model ${secili ? 'is-on' : ''}`}
      onClick={() => sec(model.id)}
      aria-pressed={secili}
    >
      <span className="st-model-top">
        <span className="st-model-ad">{model.ad || model.id}</span>
        {secili && <Check size={16} className="st-model-tick" />}
      </span>

      <span className="st-model-badges">
        <span className="st-badge">{t(`ai.level.${k.zeka}`)}</span>
        {enAgilli && <span className="st-badge is-best"><Sparkles size={11} /> {t('ai.smartest')}</span>}
        {k.qeydAcari && <span className="st-badge is-soft">{t(k.qeydAcari)}</span>}
      </span>

      <span className="st-model-meter">
        <Noqteler deyer={k.zeka} etiket={t('ai.intelligence')} />
        <Noqteler deyer={k.suret} etiket={t('ai.speed')} />
      </span>

      <span className="st-model-id">{model.id}</span>
    </button>
  );
}

/* ---------------- Esas sehife ---------------- */

export default function Settings() {
  const { notify } = useToast();
  const { t } = useDil();

  const [tab, setTab] = useState('acar');
  const [acarlar, setAcarlar] = useState(bosAcarlar);
  const [ilkAcarlar, setIlkAcarlar] = useState(bosAcarlar);
  const [gorunen, setGorunen] = useState({});

  /* AI is teyinatlari: { addWord: {provider, model}, ... } */
  const [teyinatlar, setTeyinatlar] = useState(() =>
    Object.fromEntries(AI_ISLERI.map((i) => [i.id, isiOxu(i.id)])));
  const [seciliIs, setSeciliIs] = useState(AI_ISLERI[0].id);

  const [siyahi, setSiyahi] = useState({});           // provayder -> {models, canli}
  const [yenilenir, setYenilenir] = useState(false);
  const [sesTest, setSesTest] = useState(null);       // null | 'gedir' | {ok, mesaj}

  /* Ilk yukleme */
  useEffect(() => {
    const a = oxunanAcarlar();
    setAcarlar(a);
    setIlkAcarlar(a);
  }, []);

  const modelleriYukle = useCallback(async () => {
    setYenilenir(true);
    try {
      const cavablar = await Promise.all(PROVAYDERLER.map((p) => listModels(p.id)));
      setSiyahi(Object.fromEntries(PROVAYDERLER.map((p, i) => [p.id, cavablar[i]])));
    } finally {
      setYenilenir(false);
    }
  }, []);

  useEffect(() => { modelleriYukle(); }, [modelleriYukle]);

  /* Teyin edilmis model provayderde artiq yoxdursa siyahinin en yaxsisina kecirik.
     (Groq modelleri vaxtasiri silinir - eks halda hec ne secili gorunmurdu.) */
  useEffect(() => {
    for (const is of AI_ISLERI) {
      const cari = teyinatlar[is.id];
      const m = siyahi[cari.provider]?.models;
      if (!m?.length) continue;
      if (cari.model && m.some((x) => x.id === cari.model)) continue;

      const enYaxsi = [...m].sort((a, b) => modelKeyfiyyeti(b.id).zeka - modelKeyfiyyeti(a.id).zeka)[0];
      if (enYaxsi && enYaxsi.id !== cari.model) {
        setTeyinatlar((k) => ({ ...k, [is.id]: { ...k[is.id], model: enYaxsi.id } }));
        isiYaz(is.id, { ...cari, model: enYaxsi.id });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [siyahi]);

  /* AI teyinati derhal yazilir - "Yadda saxla" gozlemir */
  const teyinatDeyis = (isId, yeni) => {
    setTeyinatlar((k) => {
      const tam = { ...k[isId], ...yeni };
      isiYaz(isId, tam);
      return { ...k, [isId]: tam };
    });
  };

  const deyisib = SERVISLER.some(
    (s) => (acarlar[s] || '').trim() !== (ilkAcarlar[s] || '').trim(),
  );

  const saxla = () => {
    SERVISLER.forEach((s) => storeApiKey(s, acarlar[s]));
    setIlkAcarlar(oxunanAcarlar());
    setSesTest(null);
    notify(t('set.saved'), 'success');
    modelleriYukle();   // yeni acarla canli siyahi gelsin
  };

  /* ElevenLabs acarini yerinde sinaqdan kecirir.
     Hele saxlanmamis acar da sinansin deye muveqqeti yazilir, sonra geri qaytarilir. */
  const sesiTestEt = async () => {
    const yazilan = (acarlar.elevenlabs || '').trim();
    const acarAdi = API_SERVICES.elevenlabs.storageKey;
    const kohne = localStorage.getItem(acarAdi);
    if (yazilan) localStorage.setItem(acarAdi, yazilan);

    setSesTest('gedir');
    try {
      await speakWithElevenLabs('Guten Tag! Das ist ein Test.');
      setSesTest({ ok: true, mesaj: t('set.voice.ok') });
    } catch (e) {
      setSesTest({ ok: false, mesaj: e.message });
    } finally {
      if (kohne === null) localStorage.removeItem(acarAdi);
      else localStorage.setItem(acarAdi, kohne);
    }
  };

  const acarSayi = SERVISLER.filter((s) => (acarlar[s] || '').trim()).length;

  /* Secili isin model siyahisi - agilliya gore siralanir */
  const cariTeyinat = teyinatlar[seciliIs];
  const cariDurum = siyahi[cariTeyinat.provider];

  const siralanmisModeller = useMemo(() => {
    const m = cariDurum?.models || [];
    return [...m]
      .map((x) => ({ m: x, k: modelKeyfiyyeti(x.id) }))
      .sort((a, b) => (b.k.zeka - a.k.zeka) || (b.k.suret - a.k.suret));
  }, [cariDurum]);

  const enYuksekZeka = siralanmisModeller.length ? siralanmisModeller[0].k.zeka : 0;

  /** Bir isin altinda gorunen qisa xulase: "Gemini · Gemini 3.6 Flash" */
  const isXulasesi = (isId) => {
    const s = teyinatlar[isId];
    const pAd = PROVAYDERLER.find((p) => p.id === s.provider)?.ad || s.provider;
    const m = siyahi[s.provider]?.models?.find((x) => x.id === s.model);
    return `${pAd} · ${m?.ad || (s.model || t('set.ai.default'))}`;
  };

  return (
    <div className="st">
      <header className="st-head">
        <div>
          <h2>{t('set.title')}</h2>
          <p>{t('set.sub')}</p>
        </div>
        <span className="st-count">{t('set.keyCount', { a: acarSayi, b: SERVISLER.length })}</span>
      </header>

      <nav className="st-tabs">
        <button className={tab === 'acar' ? 'is-on' : ''} onClick={() => setTab('acar')}>
          <Key size={15} /> {t('set.tab.keys')}
        </button>
        <button className={tab === 'model' ? 'is-on' : ''} onClick={() => setTab('model')}>
          <Cpu size={15} /> {t('set.tab.ai')}
        </button>
      </nav>

      {/* ================= API ACARLARI ================= */}
      {tab === 'acar' && (
        <section className="st-block">
          <p className="st-note is-info">
            <ShieldCheck size={14} />
            {t('set.keys.note')}
          </p>

          <div className="st-keys">
            {SERVISLER.map((s) => {
              const cfg = API_SERVICES[s];
              const doludur = !!(acarlar[s] || '').trim();
              return (
                <div className="st-key" key={s}>
                  <div className="st-key-head">
                    <span className="st-key-ad">{cfg.label}</span>
                    <span className={`st-pill ${doludur ? 'is-ok' : ''}`}>
                      {doludur ? t('set.key.set') : t('set.key.empty')}
                    </span>
                  </div>

                  <p className="st-key-mqsd">{t(`set.service.${s}`)}</p>

                  {/*
                    type="password" ISLEDILMIR: brauzerler sifre sahesi gorende
                    "sifreni yadda saxla" teklifini cixarir. Sahe adi metndir,
                    maskeleme CSS ile edilir.
                  */}
                  <div className="st-key-input">
                    <input
                      type="text"
                      value={acarlar[s]}
                      onChange={(e) => setAcarlar((k) => ({ ...k, [s]: e.target.value }))}
                      placeholder={cfg.placeholder}
                      className={gorunen[s] ? '' : 'is-masked'}
                      autoComplete="off"
                      autoCorrect="off"
                      autoCapitalize="off"
                      spellCheck="false"
                      data-lpignore="true"
                      data-1p-ignore="true"
                      data-bwignore="true"
                      data-form-type="other"
                    />
                    <button
                      type="button"
                      onClick={() => setGorunen((v) => ({ ...v, [s]: !v[s] }))}
                      title={gorunen[s] ? t('set.key.hide') : t('set.key.show')}
                      tabIndex={-1}
                    >
                      {gorunen[s] ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>

                  <div className="st-key-foot">
                    <a href={cfg.link} target="_blank" rel="noopener noreferrer">
                      {t('set.key.get')} <ExternalLink size={12} />
                    </a>

                    {s === 'elevenlabs' && (
                      <button
                        type="button"
                        className="st-mini"
                        onClick={sesiTestEt}
                        disabled={sesTest === 'gedir' || !doludur}
                      >
                        {sesTest === 'gedir'
                          ? <><Loader2 size={13} className="st-spin" /> {t('set.voice.testing')}</>
                          : <><Volume2 size={13} /> {t('set.voice.test')}</>}
                      </button>
                    )}
                  </div>

                  {s === 'elevenlabs' && sesTest && sesTest !== 'gedir' && (
                    <p className={`st-note ${sesTest.ok ? 'is-ok' : 'is-warn'}`}>
                      {sesTest.ok ? <Check size={14} /> : <AlertTriangle size={14} />}
                      {sesTest.mesaj}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ================= YAPAY ZEKA ISLERI ================= */}
      {tab === 'model' && (
        <>
          <div className="st-model-bar">
            <p className="st-note is-info">
              <Sparkles size={14} />
              {t('set.ai.note')}
            </p>
            <button className="st-mini" onClick={modelleriYukle} disabled={yenilenir}>
              <RotateCw size={13} className={yenilenir ? 'st-spin' : ''} /> {t('set.ai.refresh')}
            </button>
          </div>

          {/* Isler - hansini ayarladigini secirsen */}
          <div className="st-tasks">
            {AI_ISLERI.map((is) => (
              <button
                key={is.id}
                type="button"
                className={`st-task ${seciliIs === is.id ? 'is-on' : ''}`}
                onClick={() => setSeciliIs(is.id)}
                aria-pressed={seciliIs === is.id}
              >
                <span className="st-task-ad">{t(is.adAcari)}</span>
                <span className="st-task-model">{isXulasesi(is.id)}</span>
              </button>
            ))}
          </div>

          {/* Secili isin ayari */}
          <section className="st-block">
            <header className="st-block-head">
              <h3>{t(AI_ISLERI.find((i) => i.id === seciliIs).adAcari)}</h3>
              <p>{t(AI_ISLERI.find((i) => i.id === seciliIs).izahAcari)}</p>
            </header>

            <div className="st-field-row">
              <span className="st-field-label">{t('set.ai.provider')}</span>
              <div className="st-provs">
                {PROVAYDERLER.map((prov) => {
                  const acarYox = !getApiKey(prov.servis);
                  return (
                    <button
                      key={prov.id}
                      type="button"
                      className={`st-prov ${cariTeyinat.provider === prov.id ? 'is-on' : ''} ${acarYox ? 'is-nokey' : ''}`}
                      onClick={() => teyinatDeyis(seciliIs, { provider: prov.id, model: '' })}
                      title={acarYox ? t('set.ai.noKey') : prov.ad}
                    >
                      {prov.ad}
                      {acarYox && <em>{t('set.ai.noKeyShort')}</em>}
                    </button>
                  );
                })}
              </div>
            </div>

            {cariDurum && !cariDurum.canli && (
              <p className="st-note is-warn">
                <AlertTriangle size={14} />
                {t('set.ai.fallbackList')}
              </p>
            )}

            {!siralanmisModeller.length ? (
              <p className="st-note"><Loader2 size={14} className="st-spin" /> {t('set.ai.loading')}</p>
            ) : (
              <div className="st-models">
                {siralanmisModeller.map(({ m, k }) => (
                  <ModelKarti
                    key={m.id}
                    model={m}
                    secili={cariTeyinat.model === m.id}
                    sec={(id) => teyinatDeyis(seciliIs, { model: id })}
                    enAgilli={k.zeka === enYuksekZeka && enYuksekZeka >= 4}
                  />
                ))}
              </div>
            )}

            <p className="st-note">{t('set.ai.instant')}</p>
          </section>
        </>
      )}

      {/* Saxlama zolagi yalniz acarlar ucundur */}
      {tab === 'acar' && (
        <div className={`st-save ${deyisib ? 'is-active' : ''}`}>
          <span>{deyisib ? t('set.save.dirty') : t('set.save.clean')}</span>
          <button onClick={saxla} disabled={!deyisib}>
            <Save size={16} /> {t('set.save.button')}
          </button>
        </div>
      )}
    </div>
  );
}
