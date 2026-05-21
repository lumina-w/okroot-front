import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ScanLine,
  BookOpen,
  ChefHat,
  Check,
  ArrowRight,
  ArrowUpRight,
  WifiOff,
} from 'lucide-react';

import { BrandMark } from '@/components/ui';
import { useAuthStore } from '@/stores/auth';
import { usePageTitle } from '@/lib/usePageTitle';
import { gsap, useGSAP } from '@/lib/gsap';

/* ------------------------------------------------------------------ */
/* Content                                                             */
/* ------------------------------------------------------------------ */

const CONDITIONS = [
  { tag: 'Celíaca',   line: 'Cada etiqueta cruzada contra TACC y trazas de gluten.' },
  { tag: 'Diabética', line: 'Carga glucémica y azúcares al frente, sin letra chica.' },
  { tag: 'Sin lactosa', line: 'Lácteos y derivados detectados antes del primer bocado.' },
] as const;

const FEATURES = [
  {
    n: '01',
    Icon: ScanLine,
    title: 'Escaneá y sabé al toque',
    body: 'Fotografiá la etiqueta. La IA revisa cada ingrediente contra tu perfil y te da un veredicto claro en segundos: podés comerlo, tené cuidado, o evitalo.',
  },
  {
    n: '02',
    Icon: BookOpen,
    title: 'Tu diario, sin fricción',
    body: 'Registrá comidas y seguí tus macros del día. Todo offline-first: sigue funcionando aunque te quedes sin señal en la góndola.',
  },
  {
    n: '03',
    Icon: ChefHat,
    title: 'Recetas que sí podés',
    body: 'Recetas filtradas por tus condiciones — todas sin TACC y sin lactosa cuando las necesitás. Cero adivinanzas, cero sustos.',
  },
] as const;

const STEPS = [
  { n: '01', title: 'Sacá la foto', body: 'Apuntá a la lista de ingredientes. Una foto basta.' },
  { n: '02', title: 'Leé el veredicto', body: 'Verde, ámbar o rojo. Directo, sin tecnicismos.' },
  { n: '03', title: 'Guardá y seguí', body: 'Sumalo a tu diario y vas armando tu historial.' },
] as const;

/* ------------------------------------------------------------------ */
/* Hero verdict mock — a tiny recreation of the Scanner result card    */
/* ------------------------------------------------------------------ */

function VerdictMock() {
  return (
    <div className="hero-visual relative w-full max-w-[320px]">
      <div className="rounded-[28px] border-hairline bg-cream overflow-hidden shadow-[0_4px_20px_rgba(42,22,80,0.10)]">
        {/* Deep app header */}
        <div className="bg-deep px-5 pt-6 pb-5">
          <p className="font-sans font-semibold text-[11px] tracking-[0.1em] uppercase text-cream-60">
            Escáner
          </p>
          <p className="font-display font-semibold text-[18px] text-cream mt-1">
            Resultado del análisis
          </p>
        </div>

        {/* Verdict card */}
        <div className="p-5">
          <div className="relative bg-white border-hairline rounded-2xl p-4 overflow-hidden">
            <span className="absolute inset-x-0 top-0 h-1 bg-ok" aria-hidden="true" />
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ok-bg">
                <Check size={20} strokeWidth={1.8} className="text-ok-text" />
              </span>
              <div>
                <p className="font-display font-semibold text-[18px] text-ok-text leading-tight">
                  Podés comerlo
                </p>
                <p className="font-sans text-[13px] text-muted leading-snug">
                  Galletas de arroz · sin TACC
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2">
              {[
                ['Carbo', '18 g'],
                ['Proteína', '2 g'],
                ['Grasa', '3 g'],
              ].map(([k, v]) => (
                <div key={k} className="rounded-xl bg-lavender px-2 py-2 text-center">
                  <p className="font-sans text-[11px] tracking-[0.06em] uppercase text-muted">{k}</p>
                  <p className="font-display font-semibold text-[18px] text-deep mt-0.5">{v}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Floating offline chip — depth without shadows */}
      <div className="absolute -bottom-4 -left-4 flex items-center gap-2 rounded-full border-hairline bg-white px-3 py-2">
        <WifiOff size={16} strokeWidth={1.8} className="text-violet" />
        <span className="font-sans text-[12px] font-medium text-deep">Funciona offline</span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Landing                                                             */
/* ------------------------------------------------------------------ */

export default function LandingPage() {
  usePageTitle('Root — Comé limpio. Vivé libre.');
  const isAuthed = useAuthStore((s) => s.status === 'authenticated');
  const root = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);

  const primaryHref = isAuthed ? '/scanner' : '/register';
  const primaryLabel = isAuthed ? 'Abrir Root' : 'Crear cuenta gratis';

  /* Nav background appears once the hero is scrolled past. */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      const q = gsap.utils.selector(root);

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        /* Hero entrance — one orchestrated load. */
        const tl = gsap.timeline({ defaults: { ease: 'power3.out', duration: 0.9 } });
        tl.from('.hero-eyebrow', { y: 18, opacity: 0, duration: 0.6 })
          .from('.hero-line', { yPercent: 110, duration: 1, stagger: 0.12 }, '-=0.25')
          .from('.hero-sub', { y: 18, opacity: 0 }, '-=0.55')
          .from('.hero-cta', { y: 18, opacity: 0, stagger: 0.1 }, '-=0.55')
          .from('.hero-note', { opacity: 0 }, '-=0.5')
          .from('.hero-visual', { y: 40, opacity: 0, duration: 1.1 }, '-=0.9');

        /* Gentle parallax on the hero mock. */
        gsap.to('.hero-visual', {
          yPercent: -10,
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
        });

        /* Single-element reveals. */
        q('.reveal').forEach((el) => {
          gsap.from(el, {
            y: 32,
            opacity: 0,
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 85%', once: true },
          });
        });

        /* Staggered groups — children animate in sequence. */
        q('.reveal-group').forEach((group) => {
          gsap.from(group.children, {
            y: 28,
            opacity: 0,
            duration: 0.7,
            stagger: 0.1,
            ease: 'power3.out',
            scrollTrigger: { trigger: group, start: 'top 80%', once: true },
          });
        });
      });
    },
    { scope: root },
  );

  const goToFeatures = () => {
    document.getElementById('como-funciona')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div ref={root} className="min-h-dvh w-full bg-cream text-text font-sans overflow-x-hidden">
      {/* ───────────────────────── Nav ───────────────────────── */}
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-colors duration-200 ${
          scrolled ? 'bg-cream/95 border-b-hairline' : 'bg-transparent'
        }`}
      >
        <nav className="mx-auto flex max-w-[1180px] items-center justify-between px-6 py-4 md:px-10">
          <Link to="/" className="flex items-center gap-2.5" aria-label="Root — inicio">
            <BrandMark size={32} />
            <span className="font-display font-bold text-[20px] tracking-[-0.02em] text-deep">
              Root
            </span>
          </Link>
          <div className="flex items-center gap-2 md:gap-4">
            {!isAuthed && (
              <Link
                to="/login"
                className="hidden font-sans text-[14px] font-medium text-deep px-3 py-2 rounded-lg hover:bg-mist transition-colors sm:inline-block"
              >
                Ingresar
              </Link>
            )}
            <Link
              to={primaryHref}
              className="inline-flex items-center gap-1.5 rounded-lg bg-deep px-4 py-2.5 font-sans text-[14px] font-semibold text-cream transition-[transform,background-color] duration-200 hover:bg-deep-90 active:scale-[0.98]"
            >
              {primaryLabel}
              <ArrowRight size={16} strokeWidth={1.8} />
            </Link>
          </div>
        </nav>
      </header>

      {/* ───────────────────────── Hero ───────────────────────── */}
      <section className="mx-auto grid max-w-[1180px] grid-cols-1 items-center gap-12 px-6 pt-32 pb-20 md:grid-cols-[1.05fr_0.95fr] md:px-10 md:pt-40 md:pb-28">
        <div>
          <p className="hero-eyebrow font-sans text-[11px] font-semibold uppercase tracking-[0.1em] text-violet">
            Nutrición personalizada · LATAM
          </p>

          <h1 className="mt-5 font-display font-bold leading-[0.98] tracking-[-0.02em] text-deep text-[clamp(2.75rem,7vw,5.25rem)]">
            <span className="block overflow-hidden">
              <span className="hero-line block">Comé limpio.</span>
            </span>
            <span className="block overflow-hidden">
              <span className="hero-line block text-violet">Viví libre.</span>
            </span>
          </h1>

          <p className="hero-sub mt-6 max-w-[34ch] font-sans text-[clamp(1rem,1.4vw,1.125rem)] leading-relaxed text-muted">
            Root escanea cualquier etiqueta y te dice en segundos si es para vos.
            Pensado para celíacas, diabéticas e intolerantes a la lactosa.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              to={primaryHref}
              className="hero-cta inline-flex items-center justify-center gap-2 rounded-lg bg-deep px-7 py-3.5 font-sans text-[15px] font-semibold text-cream transition-[transform,background-color] duration-200 hover:bg-deep-90 active:scale-[0.98]"
            >
              {primaryLabel}
              <ArrowRight size={18} strokeWidth={1.8} />
            </Link>
            <button
              type="button"
              onClick={goToFeatures}
              className="hero-cta inline-flex items-center justify-center gap-2 rounded-lg border border-deep-20 bg-white px-7 py-3.5 font-sans text-[15px] font-semibold text-deep transition-[transform,background-color] duration-200 hover:bg-mist active:scale-[0.98]"
            >
              Ver cómo funciona
            </button>
          </div>

          <p className="hero-note mt-4 font-sans text-[13px] text-muted">
            Gratis. Sin tarjeta. Sin excusas.
          </p>
        </div>

        <div className="flex justify-center md:justify-end">
          <VerdictMock />
        </div>
      </section>

      {/* ─────────────────── Conditions strip ─────────────────── */}
      <section className="border-y-hairline bg-white">
        <div className="mx-auto max-w-[1180px] px-6 py-14 md:px-10 md:py-20">
          <p className="reveal font-sans text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">
            Pensado para tu cuerpo
          </p>
          <div className="reveal-group mt-8 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border-hairline bg-border md:grid-cols-3">
            {CONDITIONS.map((c) => (
              <div key={c.tag} className="bg-white p-6 md:p-8">
                <p className="font-display font-semibold text-[20px] text-deep">{c.tag}</p>
                <p className="mt-2 font-sans text-[14px] leading-relaxed text-muted">{c.line}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─────────────────────── Features ─────────────────────── */}
      <section id="como-funciona" className="mx-auto max-w-[1180px] px-6 py-20 md:px-10 md:py-32">
        <h2 className="reveal max-w-[18ch] font-display font-bold leading-[1.05] tracking-[-0.01em] text-deep text-[clamp(2rem,4.5vw,3.25rem)]">
          Tres gestos. Cero dudas.
        </h2>

        <div className="mt-14 flex flex-col gap-px overflow-hidden rounded-2xl border-hairline bg-border md:mt-20">
          {FEATURES.map(({ n, Icon, title, body }) => (
            <article
              key={n}
              className="reveal grid grid-cols-1 items-start gap-5 bg-cream p-7 md:grid-cols-[auto_1fr_1.4fr] md:gap-10 md:p-10"
            >
              <span className="font-display font-semibold text-[clamp(2.5rem,5vw,4rem)] leading-none text-border">
                {n}
              </span>
              <div className="flex items-center gap-4 md:flex-col md:items-start md:gap-5">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-lavender">
                  <Icon size={24} strokeWidth={1.8} className="text-violet" />
                </span>
                <h3 className="font-display font-semibold text-[22px] leading-tight text-deep md:text-[26px]">
                  {title}
                </h3>
              </div>
              <p className="font-sans text-[15px] leading-relaxed text-muted md:text-[16px]">
                {body}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* ───────────────────── Stats band (Deep) ──────────────── */}
      <section className="bg-deep">
        <div className="reveal-group mx-auto grid max-w-[1180px] grid-cols-1 gap-10 px-6 py-16 text-center sm:grid-cols-3 md:px-10 md:py-24">
          {[
            ['48', 'recetas seguras, filtradas por tus condiciones'],
            ['3', 'condiciones cubiertas en un solo perfil'],
            ['< 10 s', 'para un veredicto de la IA sobre cualquier etiqueta'],
          ].map(([big, small]) => (
            <div key={small}>
              <p className="font-display font-bold text-[clamp(3rem,6vw,4.5rem)] leading-none text-cream">
                {big}
              </p>
              <p className="mx-auto mt-3 max-w-[24ch] font-sans text-[14px] leading-relaxed text-cream-60">
                {small}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ─────────────────────── How it works ─────────────────── */}
      <section className="mx-auto max-w-[1180px] px-6 py-20 md:px-10 md:py-32">
        <p className="reveal font-sans text-[11px] font-semibold uppercase tracking-[0.1em] text-violet">
          Cómo funciona
        </p>
        <div className="reveal-group mt-10 grid grid-cols-1 gap-12 md:grid-cols-3 md:gap-10">
          {STEPS.map(({ n, title, body }) => (
            <div key={n} className="border-t-hairline pt-6">
              <span className="font-display font-semibold text-[14px] text-violet">{n}</span>
              <h3 className="mt-3 font-display font-semibold text-[22px] leading-tight text-deep">
                {title}
              </h3>
              <p className="mt-2 font-sans text-[15px] leading-relaxed text-muted">{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ─────────────────────── Final CTA ────────────────────── */}
      <section className="bg-deep">
        <div className="reveal mx-auto flex max-w-[1180px] flex-col items-start gap-8 px-6 py-20 md:px-10 md:py-28">
          <h2 className="max-w-[16ch] font-display font-bold leading-[1.02] tracking-[-0.01em] text-cream text-[clamp(2.25rem,5vw,4rem)]">
            Empezá hoy. Es gratis.
          </h2>
          <Link
            to={primaryHref}
            className="inline-flex items-center gap-2 rounded-lg bg-violet px-8 py-4 font-sans text-[16px] font-semibold text-white transition-[transform,opacity] duration-200 hover:opacity-90 active:scale-[0.98]"
          >
            {primaryLabel}
            <ArrowUpRight size={20} strokeWidth={1.8} />
          </Link>
          <p className="font-display italic text-[16px] text-cream-60">Comé limpio. Vivé libre.</p>
        </div>
      </section>

      {/* ───────────────────────── Footer ─────────────────────── */}
      <footer className="border-t-hairline bg-cream">
        <div className="mx-auto flex max-w-[1180px] flex-col gap-6 px-6 py-12 md:flex-row md:items-center md:justify-between md:px-10">
          <div className="flex items-center gap-2.5">
            <BrandMark size={28} />
            <span className="font-display font-bold text-[16px] tracking-[-0.02em] text-deep">
              Root
            </span>
            <span className="font-sans text-[13px] text-muted">· Lúmina W</span>
          </div>
          <nav className="flex items-center gap-6">
            <Link to="/terms" className="font-sans text-[14px] text-muted hover:text-deep transition-colors">
              Términos
            </Link>
            <Link to="/privacy" className="font-sans text-[14px] text-muted hover:text-deep transition-colors">
              Privacidad
            </Link>
            <Link to="/login" className="font-sans text-[14px] text-muted hover:text-deep transition-colors">
              Ingresar
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
