/**
 * Hamzah home blocks (declared in twilight.json as `home.hz-*`, registered in app/router.tsx).
 * Every text is editable from the theme editor; the defaults below match the brand file.
 * Styling: app/styles/04-components/hz.scss.
 */
import { memo, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { product as productApi } from '@salla.sa/twilight-theme-engine/api/product';
import { ProductCard } from '../product';
import {
  categoryId,
  linkUrl,
  quoteUrl,
  useHzSettings,
  waUrl,
} from '../../lib/hz';

type Data = Record<string, unknown> & { position?: number };
interface Cat {
  id?: number | string;
  name?: string;
  url?: string;
  image?: string;
}

const text = (v: unknown, d = '') => (typeof v === 'string' && v.trim() ? v : d);
const list = <T,>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);

/** Adds `is-in` to every `.hz-reveal` inside the block once it scrolls into view. */
function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const items = Array.from(root.querySelectorAll<HTMLElement>('.hz-reveal'));
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-in'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-in');
            io.unobserve(e.target);
          }
        }),
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    );
    items.forEach((el, i) => {
      el.style.setProperty('--hz-delay', `${(i % 6) * 60}ms`);
      io.observe(el);
    });
    return () => io.disconnect();
  }, []);
  return ref;
}

/** Counts a number up when it scrolls into view; keeps any prefix/suffix (+٧, 29, فوري). */
function CountUp({ value }: { value: string }) {
  const [shown, setShown] = useState(value);
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    const digits = '٠١٢٣٤٥٦٧٨٩';
    const latin = value.replace(/[٠-٩]/g, (d) => String(digits.indexOf(d)));
    const m = latin.match(/\d+/);
    if (!el || !m || !('IntersectionObserver' in window)) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const end = parseInt(m[0], 10);
    const arabic = /[٠-٩]/.test(value);
    const fmt = (n: number) => {
      const s = arabic ? String(n).replace(/\d/g, (d) => digits[Number(d)]) : String(n);
      return value.replace(/[0-9٠-٩]+/, s);
    };
    let raf = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now();
        const step = (now: number) => {
          const p = Math.min(1, (now - t0) / 900);
          setShown(fmt(Math.round(end * (1 - Math.pow(1 - p, 3)))));
          if (p < 1) raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
      },
      { threshold: 0.6 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value]);
  return <b ref={ref}>{shown}</b>;
}

/** Opens the directory on an audience tab (hero buttons and audience cards). */
function goToDirectory(aud: 'org' | 'ind') {
  window.dispatchEvent(new CustomEvent('hz:audience', { detail: aud }));
  document.getElementById('hz-dir')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function AudLink({
  aud,
  href,
  className,
  children,
}: {
  aud: 'org' | 'ind';
  href: string | null;
  className?: string;
  children: ReactNode;
}) {
  if (href) {
    return (
      <a className={className} href={href}>
        {children}
      </a>
    );
  }
  return (
    <a
      className={className}
      href="#hz-dir"
      onClick={(e) => {
        e.preventDefault();
        goToDirectory(aud);
      }}
    >
      {children}
    </a>
  );
}

/* ------------------------------------------------------------------ hero */
export const HzHero = memo(function HzHero({ data }: { data: Data }) {
  const hz = useHzSettings();
  const ref = useReveal<HTMLDivElement>();
  const stats = list<{ value?: string; label?: string }>(data.stats);
  const chips = list<{ name?: string }>(data.chips).filter((c) => c.name);
  const primary = linkUrl(data.primary_url) ?? '#hz-dir';

  return (
    <div ref={ref} className="hz hz-hero">
      <div className="hz-hero__glow" aria-hidden="true" />
      <div className="container hz-hero__grid">
        <div className="hz-hero__copy hz-reveal">
          {text(data.badge) && <span className="hz-pill">{text(data.badge)}</span>}
          <h1 className="hz-hero__title">
            {text(data.title_main, 'معاملاتك علينا…')}{' '}
            <span>{text(data.title_accent, 'وراحتك عليك')}</span>
          </h1>
          {text(data.subtitle) && <p className="hz-hero__sub">{text(data.subtitle)}</p>}
          <div className="hz-hero__ctas">
            <a className="hz-btn hz-btn--gold" href={primary}>
              {text(data.primary_label, 'تصفح الخدمات')}
            </a>
            <a
              className="hz-btn hz-btn--ghost"
              href={waUrl(hz.whatsapp, text(data.wa_message, 'السلام عليكم يا حمزة'))}
              target="_blank"
              rel="noopener noreferrer"
            >
              <i className="sicon-whatsapp" aria-hidden="true" /> {text(data.wa_label, 'تواصل واتساب')}
            </a>
          </div>
          {stats.length > 0 && (
            <div className="hz-stats">
              {stats.map((s, i) => (
                <div className="hz-stat" key={i}>
                  <CountUp value={text(s.value)} />
                  <span>{text(s.label)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="hz-folder hz-reveal">
          <span className="hz-folder__tab">{text(data.folder_tab, 'ملف طلبك')}</span>
          <h2 className="hz-folder__title">{text(data.folder_title, 'وش تبي تخلص اليوم؟')}</h2>
          <p className="hz-folder__hint">
            {text(data.folder_hint, 'ابحث مباشرة أو اختر نوعك ونوصلك للخدمة.')}
          </p>
          <button
            type="button"
            className="hz-folder__search"
            onClick={() => window.salla?.event?.dispatch('search::open')}
          >
            <i className="sicon-search" aria-hidden="true" />
            <span>{text(data.search_placeholder, 'ابحث: عقد مندوب، مسير رواتب، سجل تجاري…')}</span>
          </button>
          <div className="hz-folder__aud">
            <AudLink aud="org" href={linkUrl(data.org_url)}>
              <i className="sicon-store2" aria-hidden="true" />
              <b>{text(data.org_label, 'خدمات المنشآت')}</b>
              <small>{text(data.org_hint)}</small>
            </AudLink>
            <AudLink aud="ind" href={linkUrl(data.ind_url)}>
              <i className="sicon-user" aria-hidden="true" />
              <b>{text(data.ind_label, 'خدمات الأفراد')}</b>
              <small>{text(data.ind_hint)}</small>
            </AudLink>
          </div>
          {chips.length > 0 && (
            <div className="hz-chips">
              {chips.map((c, i) => (
                <a key={i} href={quoteUrl(hz, c.name!)} target="_blank" rel="noopener noreferrer">
                  {c.name}
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
});

/* ------------------------------------------------------------- audience */
export const HzAudience = memo(function HzAudience({ data }: { data: Data }) {
  const ref = useReveal<HTMLDivElement>();
  const card = (aud: 'org' | 'ind', main: boolean) => {
    const cats = list<Cat>(data[`${aud}_categories`]);
    return (
      <AudLink aud={aud} href={null} className={`hz-aud-card hz-reveal${main ? ' hz-aud-card--main' : ''}`}>
        <span className="hz-aud-card__icon">
          <i className={aud === 'org' ? 'sicon-store2' : 'sicon-user'} aria-hidden="true" />
        </span>
        <h3>{text(data[`${aud}_title`], aud === 'org' ? 'أنا منشأة' : 'أنا فرد')}</h3>
        <p>{text(data[`${aud}_text`], aud === 'org' ? 'خدمات مؤسستك أو شركتك' : 'خدمات لك ولأسرتك')}</p>
        {cats.length > 0 && (
          <div className="hz-tags">
            {cats.map((c, i) => (
              <span key={i}>{c.name}</span>
            ))}
          </div>
        )}
        <span className="hz-go">
          {text(data[`${aud}_cta`], aud === 'org' ? 'ادخل دليل المنشآت' : 'ادخل دليل الأفراد')}{' '}
          <i className="sicon-arrow-left" aria-hidden="true" />
        </span>
      </AudLink>
    );
  };
  return (
    <div ref={ref} className="hz hz-sec hz-sec--white">
      <div className="container">
        <div className="hz-head hz-reveal">
          <h2 className="hz-h2">{text(data.title, 'وش تحتاج؟')}</h2>
          {text(data.subtitle) && <p className="hz-lede">{text(data.subtitle)}</p>}
        </div>
        <div className="hz-aud-grid">
          {card('org', true)}
          {card('ind', false)}
        </div>
      </div>
    </div>
  );
});

/* ------------------------------------------------------------ directory */
function CategoryProducts({ id }: { id: number }) {
  const { data, isLoading, isError } = useQuery(
    productApi.queries.list({ source: 'categories', sourceValue: [id], perPage: 24 })
  );
  const items = data?.items ?? [];
  if (isLoading) return <div className="hz-cat__loading" aria-busy="true" />;
  if (isError || !items.length) return <p className="hz-empty">لا توجد خدمات في هذا القسم حاليًا.</p>;
  return (
    <div className="s-products-list-wrapper s-products-list-vertical-cards hz-cat__grid">
      {items.map((p) => (
        <ProductCard key={p.id} product={p} layout="vertical" />
      ))}
    </div>
  );
}

function CategoryRow({ cat, defaultOpen, linkLabel }: { cat: Cat; defaultOpen: boolean; linkLabel: string }) {
  const [open, setOpen] = useState(defaultOpen);
  const [loaded, setLoaded] = useState(defaultOpen);
  const id = categoryId(cat);
  const onToggle = useCallback((e: React.SyntheticEvent<HTMLDetailsElement>) => {
    const isOpen = e.currentTarget.open;
    setOpen(isOpen);
    if (isOpen) setLoaded(true);
  }, []);
  return (
    <details className="hz-cat hz-reveal" open={open} onToggle={onToggle}>
      <summary>
        <span className="hz-cat__name">
          {cat.image && <img src={cat.image} alt="" width={32} height={32} loading="lazy" />}
          {cat.name}
        </span>
        <span className="hz-cat__plus" aria-hidden="true" />
      </summary>
      <div className="hz-cat__body">{loaded && id ? <CategoryProducts id={id} /> : null}</div>
      {cat.url && (
        <a className="hz-cat__link" href={cat.url}>
          {linkLabel} <i className="sicon-arrow-left" aria-hidden="true" />
        </a>
      )}
    </details>
  );
}

export const HzDirectory = memo(function HzDirectory({ data }: { data: Data }) {
  const ref = useReveal<HTMLDivElement>();
  const [aud, setAud] = useState<'org' | 'ind'>('org');
  useEffect(() => {
    const on = (e: Event) => {
      const v = (e as CustomEvent).detail;
      if (v === 'org' || v === 'ind') setAud(v);
    };
    window.addEventListener('hz:audience', on);
    return () => window.removeEventListener('hz:audience', on);
  }, []);
  const linkLabel = text(data.category_link_label, 'صفحة القسم كاملة');
  const tabs: Array<['org' | 'ind', string, string]> = [
    ['org', text(data.org_label, 'أنا منشأة'), 'sicon-store2'],
    ['ind', text(data.ind_label, 'أنا فرد'), 'sicon-user'],
  ];
  return (
    <div ref={ref} id="hz-dir" className="hz hz-sec hz-dir">
      <div className="container">
        <div className="hz-head hz-reveal">
          <h2 className="hz-h2">{text(data.title, 'دليل الخدمات')}</h2>
          <p className="hz-lede">{text(data.subtitle, 'اختر نوعك، بعدها القسم، بعدها الخدمة.')}</p>
        </div>
        <div className="hz-dir__tabs" role="tablist">
          {tabs.map(([key, label, icon]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={aud === key}
              className={`hz-tab${aud === key ? ' is-active' : ''}`}
              onClick={() => setAud(key)}
            >
              <i className={icon} aria-hidden="true" /> {label}
            </button>
          ))}
        </div>
        {tabs.map(([key]) => {
          const cats = list<Cat>(data[`${key}_categories`]);
          return (
            <div key={key} role="tabpanel" className={`hz-dir__panel${aud === key ? ' is-active' : ''}`}>
              {cats.length ? (
                cats.map((c, i) => (
                  <CategoryRow
                    key={`${key}-${c.id ?? c.url ?? i}`}
                    cat={c}
                    defaultOpen={i === 0}
                    linkLabel={linkLabel}
                  />
                ))
              ) : (
                <p className="hz-empty">اختر تصنيفات هذا القسم من إعدادات العنصر في محرر التصميم.</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
});

/* ---------------------------------------------------------------- plans */
export const HzPlans = memo(function HzPlans({ data }: { data: Data }) {
  const hz = useHzSettings();
  const ref = useReveal<HTMLDivElement>();
  const plans = list<{ name?: string; price?: string; period?: string; features?: string; featured?: boolean }>(
    data.plans
  ).filter((p) => p.name);
  if (!plans.length) return null;
  return (
    <div ref={ref} id="hz-plans" className="hz hz-sec">
      <div className="container">
        <div className="hz-head hz-reveal">
          <h2 className="hz-h2">{text(data.title, 'باقات المنشآت الشهرية')}</h2>
          {text(data.subtitle) && <p className="hz-lede">{text(data.subtitle)}</p>}
        </div>
        <div className="hz-plans">
          {plans.map((p, i) => (
            <div key={i} className={`hz-plan hz-reveal${p.featured ? ' is-best' : ''}`}>
              {p.featured && <span className="hz-plan__badge">{text(data.best_label, 'الأكثر طلبًا')}</span>}
              <h3>{p.name}</h3>
              <div className="hz-plan__price">
                <b>{p.price}</b> <small>{text(p.period, 'ر.س / شهريًا')}</small>
              </div>
              <ul>
                {text(p.features)
                  .split('\n')
                  .map((l) => l.trim())
                  .filter(Boolean)
                  .map((l, j) => (
                    <li key={j}>
                      <i className="sicon-check" aria-hidden="true" />
                      {l}
                    </li>
                  ))}
              </ul>
              <a
                className={`hz-btn ${p.featured ? 'hz-btn--gold' : 'hz-btn--green'}`}
                href={waUrl(hz.whatsapp, `السلام عليكم، أبي أشترك في باقة ${p.name} الشهرية`)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <i className="sicon-whatsapp" aria-hidden="true" /> {text(data.button_label, 'اشترك عبر واتساب')}
              </a>
            </div>
          ))}
        </div>
        {text(data.note) && <p className="hz-note">{text(data.note)}</p>}
      </div>
    </div>
  );
});

/* ---------------------------------------------------------------- steps */
export const HzSteps = memo(function HzSteps({ data }: { data: Data }) {
  const ref = useReveal<HTMLDivElement>();
  const steps = list<{ title?: string; text?: string }>(data.steps).filter((s) => s.title);
  if (!steps.length) return null;
  return (
    <div ref={ref} className="hz hz-sec hz-sec--white">
      <div className="container">
        <div className="hz-head hz-reveal">
          <h2 className="hz-h2">{text(data.title, 'كيف نشتغل')}</h2>
          {text(data.subtitle) && <p className="hz-lede">{text(data.subtitle)}</p>}
        </div>
        <ol className="hz-steps">
          {steps.map((s, i) => (
            <li key={i} className="hz-step hz-reveal">
              <span className="hz-step__n">{i + 1}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
});

/* -------------------------------------------------------------- reviews */
/** Links to the real reviews; quotes show only when the merchant enters them. */
export const HzReviews = memo(function HzReviews({ data }: { data: Data }) {
  const ref = useReveal<HTMLDivElement>();
  const source = text(data.source_url);
  const quotes = list<{ text?: string; name?: string }>(data.quotes).filter((q) => q.text);
  if (!source && !quotes.length) return null;
  return (
    <div ref={ref} className="hz hz-sec">
      <div className="container">
        <div className="hz-rev hz-reveal">
          <div>
            <h2 className="hz-h2">{text(data.title, 'تقييمات عملائنا')}</h2>
            {text(data.text) && <p>{text(data.text)}</p>}
          </div>
          {source && (
            <a className="hz-btn hz-btn--gold" href={source} target="_blank" rel="noopener noreferrer">
              {text(data.button_label, 'شوف التقييمات')} <i className="sicon-arrow-left" aria-hidden="true" />
            </a>
          )}
        </div>
        {quotes.length > 0 && (
          <div className="hz-quotes">
            {quotes.map((q, i) => (
              <figure key={i} className="hz-quote hz-reveal">
                <blockquote>{q.text}</blockquote>
                {q.name && <figcaption>{q.name}</figcaption>}
              </figure>
            ))}
          </div>
        )}
      </div>
    </div>
  );
});

/* ------------------------------------------------------------------ faq */
export const HzFaq = memo(function HzFaq({ data }: { data: Data }) {
  const ref = useReveal<HTMLDivElement>();
  const faqs = list<{ question?: string; answer?: string }>(data.faqs).filter((f) => f.question);
  if (!faqs.length) return null;
  return (
    <div ref={ref} id="hz-faq" className="hz hz-sec hz-sec--white">
      <div className="container hz-faq">
        <div className="hz-head hz-reveal">
          <h2 className="hz-h2">{text(data.title, 'الأسئلة الشائعة')}</h2>
          {text(data.subtitle) && <p className="hz-lede">{text(data.subtitle)}</p>}
        </div>
        <div className="hz-faq__list">
          {faqs.map((f, i) => (
            <details key={i} className="hz-qa hz-reveal" open={i === 0}>
              <summary>
                {f.question}
                <span className="hz-cat__plus" aria-hidden="true" />
              </summary>
              <p>{f.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </div>
  );
});
