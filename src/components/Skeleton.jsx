import { useDil } from '../i18n';
import './Skeleton.css';

/**
 * Yukleme skeletleri.
 *
 * Bos ekran ve ya "Yuklenir..." yazisi evezine sehifenin gelecek quruluşunu
 * gosteren solğun formalar - gozə daha rahat gelir ve sehifenin siçramasini
 * azaldir. Anbarda veri varsa bunlar umumiyyetle gorunmur.
 */

export function SkeletonLine({ w = '100%', h = 14, r = 6, style }) {
  return <span className="sk" style={{ width: w, height: h, borderRadius: r, ...style }} />;
}

/** Kelime siyahisi: basliq + axtaris + setirler */
export function SkeletonList({ rows = 8 }) {
  const { t } = useDil();
  return (
    <div className="sk-page" aria-busy="true" aria-label={t('common.loading')}>
      <div className="sk-row sk-between">
        <div>
          <SkeletonLine w="170px" h={22} />
          <SkeletonLine w="230px" h={12} style={{ marginTop: 8 }} />
        </div>
        <div className="sk-row">
          <SkeletonLine w="96px" h={34} r={9} />
          <SkeletonLine w="112px" h={34} r={9} />
        </div>
      </div>

      <div className="sk-row">
        <SkeletonLine h={40} r={10} />
        <SkeletonLine w="104px" h={40} r={10} />
      </div>

      <div className="sk-card sk-table">
        {Array.from({ length: rows }).map((_, i) => (
          <div className="sk-tr" key={i} style={{ '--i': i }}>
            <SkeletonLine w="42px" h={18} r={6} />
            <SkeletonLine w="30%" h={14} />
            <SkeletonLine w="22%" h={14} />
            <SkeletonLine w="74px" h={18} r={6} />
            <SkeletonLine w="64px" h={12} />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Istatistik: xulase zolagi + qrafik kartlari */
export function SkeletonStats() {
  const { t } = useDil();
  return (
    <div className="sk-page" aria-busy="true" aria-label={t('common.loading')}>
      <SkeletonLine w="210px" h={24} />

      <div className="sk-grid sk-grid-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div className="sk-card sk-sum" key={i} style={{ '--i': i }}>
            <SkeletonLine w="70%" h={11} />
            <SkeletonLine w="45%" h={26} style={{ marginTop: 10 }} />
          </div>
        ))}
      </div>

      <div className="sk-grid sk-grid-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div className="sk-card sk-chart" key={i} style={{ '--i': i + 4 }}>
            <SkeletonLine w="46%" h={13} />
            <div className="sk-bars">
              {[58, 82, 40, 94, 66, 76].map((h, j) => (
                <span className="sk sk-bar" key={j} style={{ height: `${h}%` }} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Tekrar: ust zolaq + kart + dugmeler */
export function SkeletonReview() {
  const { t } = useDil();
  return (
    <div className="sk-page sk-narrow" aria-busy="true" aria-label={t('common.loading')}>
      <div className="sk-row sk-between">
        <SkeletonLine w="110px" h={20} />
        <SkeletonLine w="150px" h={30} r={9} />
      </div>
      <div className="sk-card sk-review" />
      <div className="sk-grid sk-grid-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <SkeletonLine key={i} h={70} r={12} style={{ animationDelay: `${i * 70}ms` }} />
        ))}
      </div>
    </div>
  );
}

/** Ilerleme ozeti / umumi panel */
export function SkeletonPanels({ count = 3 }) {
  const { t } = useDil();
  return (
    <div className="sk-page" aria-busy="true" aria-label={t('common.loading')}>
      <SkeletonLine w="190px" h={22} />
      <div className="sk-grid sk-grid-3">
        {Array.from({ length: count * 2 }).map((_, i) => (
          <div className="sk-card sk-sum" key={i} style={{ '--i': i }}>
            <SkeletonLine w="60%" h={11} />
            <SkeletonLine w="40%" h={24} style={{ marginTop: 10 }} />
          </div>
        ))}
      </div>
      <div className="sk-card sk-block" />
    </div>
  );
}

/** Pratik: rejim kartlari */
export function SkeletonPractice() {
  const { t } = useDil();
  return (
    <div className="sk-page" aria-busy="true" aria-label={t('common.loading')}>
      <SkeletonLine w="180px" h={22} />
      <SkeletonLine w="280px" h={13} />
      <div className="sk-grid sk-grid-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div className="sk-card sk-mode" key={i} style={{ '--i': i }}>
            <SkeletonLine w="38px" h={38} r={10} />
            <SkeletonLine w="65%" h={15} style={{ marginTop: 12 }} />
            <SkeletonLine w="90%" h={11} style={{ marginTop: 8 }} />
          </div>
        ))}
      </div>
    </div>
  );
}
