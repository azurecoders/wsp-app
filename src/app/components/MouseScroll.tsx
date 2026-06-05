'use client';

import React, { useRef, useEffect, useState, useCallback } from 'react';
import { useScroll, useTransform, motion, useSpring, MotionValue } from 'framer-motion';

// ─── Config ────────────────────────────────────────────────────────
const TOTAL_FRAMES = 192;
const FRAME_PATH = (i: number) =>
  `/frames/ffout${String(i).padStart(3, '0')}.gif`;

// ─── Text story sections ────────────────────────────────────────────
interface StorySection {
  id: string;
  startProgress: number;
  endProgress: number;
  text: string;
  subtext: string;
  align: 'left' | 'center' | 'right';
  badge?: string;
}

const STORY_SECTIONS: StorySection[] = [
  {
    id: 'intro',
    startProgress: 0,
    endProgress: 0.18,
    text: 'WSP',
    subtext: 'Wireless Mouse',
    align: 'center',
    badge: '2025 Edition',
  },
  {
    id: 'precision',
    startProgress: 0.22,
    endProgress: 0.48,
    text: 'Precision Engineering.',
    subtext: 'Every component crafted to 0.001mm tolerance. Feel the difference in every click.',
    align: 'left',
    badge: '26,000 DPI Sensor',
  },
  {
    id: 'titanium',
    startProgress: 0.52,
    endProgress: 0.78,
    text: 'Titanium Drivers.',
    subtext: 'Ultra-thin dual-membrane switches rated for 100 million actuations.',
    align: 'right',
    badge: 'OMRON Switches',
  },
  {
    id: 'cta',
    startProgress: 0.82,
    endProgress: 1.0,
    text: 'Hear Everything.',
    subtext: 'Zero latency. Zero compromise. Wireless redefined.',
    align: 'center',
    badge: '4K Hz Polling',
  },
];

const FADE_MARGIN = 0.035;

// ─── Progress Bar ───────────────────────────────────────────────────
function ProgressBar({ scrollYProgress }: { scrollYProgress: MotionValue<number> }) {
  const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });
  return (
    <motion.div
      className="progress-bar"
      style={{ scaleX, width: '100%' }}
    />
  );
}

// ─── Ambient Glow ───────────────────────────────────────────────────
function AmbientGlow({ scrollYProgress }: { scrollYProgress: MotionValue<number> }) {
  const opacity = useTransform(scrollYProgress, [0, 0.15, 0.85, 1], [0.15, 0.4, 0.4, 0.15]);

  return (
    <motion.div
      className="absolute inset-0 pointer-events-none z-0"
      style={{ opacity }}
    >
      <motion.div
        className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] h-[80%] rounded-full"
        style={{
          background: useTransform(
            scrollYProgress,
            [0, 0.33, 0.66, 1],
            [
              'radial-gradient(ellipse at 50% 50%, rgba(124,111,255,0.15), transparent 70%)',
              'radial-gradient(ellipse at 50% 50%, rgba(99,102,241,0.12), transparent 70%)',
              'radial-gradient(ellipse at 50% 50%, rgba(168,85,247,0.12), transparent 70%)',
              'radial-gradient(ellipse at 50% 50%, rgba(124,111,255,0.15), transparent 70%)',
            ]
          ),
        }}
      />
      <motion.div
        className="absolute top-1/2 right-1/4 -translate-y-1/2 w-[50%] h-[60%] rounded-full"
        style={{
          background: useTransform(
            scrollYProgress,
            [0, 0.5, 1],
            [
              'radial-gradient(ellipse at center, rgba(59,130,246,0.06), transparent 70%)',
              'radial-gradient(ellipse at center, rgba(124,111,255,0.08), transparent 70%)',
              'radial-gradient(ellipse at center, rgba(168,85,247,0.06), transparent 70%)',
            ]
          ),
        }}
      />
    </motion.div>
  );
}

// ─── Story Text Overlay with continuous transforms ─────────────────
function StoryText({
  section,
  scrollYProgress,
}: {
  section: StorySection;
  scrollYProgress: MotionValue<number>;
}) {
  const opacity = useTransform(
    scrollYProgress,
    [
      section.startProgress,
      section.startProgress + FADE_MARGIN,
      section.endProgress - FADE_MARGIN,
      section.endProgress,
    ],
    [0, 1, 1, 0]
  );

  const y = useTransform(
    scrollYProgress,
    [
      section.startProgress,
      section.startProgress + FADE_MARGIN * 1.5,
      section.endProgress - FADE_MARGIN * 1.5,
      section.endProgress,
    ],
    [24, 0, 0, -24]
  );

  const filter = useTransform(
    scrollYProgress,
    [
      section.startProgress,
      section.startProgress + FADE_MARGIN,
      section.endProgress - FADE_MARGIN,
      section.endProgress,
    ],
    ['blur(10px)', 'blur(0px)', 'blur(0px)', 'blur(10px)']
  );

  const alignClass = {
    left: 'items-start text-left',
    center: 'items-center text-center',
    right: 'items-end text-right',
  }[section.align];

  const positionClass = {
    left: 'left-8 md:left-16 right-auto',
    center: 'left-1/2 -translate-x-1/2 w-[90vw] max-w-2xl',
    right: 'right-8 md:right-16 left-auto',
  }[section.align];

  const isCenter = section.align === 'center';

  return (
    <motion.div
      className={`absolute bottom-[12%] ${positionClass} flex flex-col gap-3 pointer-events-none z-20`}
      style={{ opacity, y, filter, willChange: 'transform, opacity, filter' }}
    >
      <div className={`flex flex-col gap-2 ${alignClass}`}>
        {section.badge && (
          <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.2em] uppercase px-3 py-1.5 rounded-full border border-white/10 bg-white/5 backdrop-blur-md text-white/50 w-fit">
            <span className="w-1 h-1 rounded-full bg-violet-400 inline-block" />
            {section.badge}
          </span>
        )}

        {section.id === 'intro' ? (
          <div className={`flex flex-col gap-0 ${alignClass}`}>
            <h1
              className="font-black tracking-tighter leading-none text-white/95"
              style={{ fontSize: 'clamp(4rem, 12vw, 9rem)' }}
            >
              {section.text}
            </h1>
            <p
              className="font-light tracking-[0.4em] uppercase text-white/40"
              style={{ fontSize: 'clamp(0.75rem, 2vw, 1rem)' }}
            >
              {section.subtext}
            </p>
          </div>
        ) : (
          <>
            <h2
              className="font-bold tracking-tighter leading-tight text-white/92"
              style={{ fontSize: 'clamp(2rem, 5vw, 4.5rem)' }}
            >
              {section.text}
            </h2>
            <p
              className={`max-w-sm text-white/55 font-light leading-relaxed ${isCenter ? 'mx-auto' : ''}`}
              style={{ fontSize: 'clamp(0.85rem, 1.5vw, 1.05rem)' }}
            >
              {section.subtext}
            </p>
          </>
        )}
      </div>
    </motion.div>
  );
}

// ─── Glassmorphism Nav ─────────────────────────────────────────────
function Nav({ scrollYProgress }: { scrollYProgress: MotionValue<number> }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const unsub = scrollYProgress.on('change', (v) => setScrolled(v > 0.02));
    return unsub;
  }, [scrollYProgress]);

  const navBg = useTransform(
    scrollYProgress,
    [0, 0.03, 0.08],
    ['rgba(5,5,5,0)', 'rgba(5,5,5,0.3)', 'rgba(5,5,5,0.6)']
  );

  return (
    <motion.nav
      className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 md:px-12 py-4"
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.div
        className="absolute inset-0 z-[-1]"
        style={{
          background: navBg,
          backdropFilter: 'blur(16px) saturate(1.3)',
          WebkitBackdropFilter: 'blur(16px) saturate(1.3)',
          borderBottom: scrolled ? '1px solid rgba(255,255,255,0.05)' : '1px solid transparent',
          transition: 'border-color 0.4s ease',
        }}
      />
      <div className="flex items-center gap-3">
        <span className="text-white font-black text-xl tracking-tighter">WSP</span>
        <span className="hidden md:block h-4 w-px bg-white/10" />
        <span className="hidden md:block text-white/35 text-xs tracking-widest uppercase font-light">Wireless</span>
      </div>
      <div className="flex items-center gap-5">
        <div className="hidden md:flex items-center gap-6 text-white/35 text-xs tracking-widest uppercase">
          {['Technology', 'Design', 'Buy'].map((item) => (
            <button
              key={item}
              className="relative py-1 hover:text-white/80 transition-colors duration-300 group"
            >
              {item}
              <span className="absolute bottom-0 left-0 w-0 h-px bg-violet-400/60 group-hover:w-full transition-all duration-300" />
            </button>
          ))}
        </div>
        <button className="text-xs font-semibold tracking-widest uppercase px-5 py-2 rounded-full glass text-white/70 hover:bg-white/10 hover:border-white/20 transition-all duration-300 active:scale-95">
          $149
        </button>
      </div>
    </motion.nav>
  );
}

// ─── Scroll Hint ────────────────────────────────────────────────────
function ScrollHint({ scrollYProgress }: { scrollYProgress: MotionValue<number> }) {
  const opacity = useTransform(scrollYProgress, [0, 0.04, 0.08], [1, 0.5, 0]);

  return (
    <motion.div
      className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 z-20 pointer-events-none"
      style={{ opacity }}
    >
      <span className="text-white/25 text-[10px] tracking-[0.25em] uppercase font-light">Scroll</span>
      <div className="w-px h-8 bg-gradient-to-b from-white/20 to-transparent relative overflow-hidden">
        <motion.div
          className="absolute top-0 left-0 w-full h-3 bg-white/40 rounded-full"
          animate={{ y: [0, 24, 0] }}
          transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
        />
      </div>
    </motion.div>
  );
}

// ─── Loading Screen ─────────────────────────────────────────────────
function LoadingScreen({ loadedCount, isLoaded }: { loadedCount: number; isLoaded: boolean }) {
  const loadPercent = Math.round((loadedCount / TOTAL_FRAMES) * 100);
  const circumference = 2 * Math.PI * 24;

  return (
    <motion.div
      className="fixed inset-0 z-[60] flex flex-col items-center justify-center gap-6 bg-[#050505]"
      initial={{ opacity: 1 }}
      animate={{ opacity: isLoaded ? 0 : 1 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      style={{ pointerEvents: isLoaded ? 'none' : 'all' }}
    >
      <div className="flex flex-col items-center gap-5">
        <motion.div
          className="text-5xl font-black tracking-tighter text-white/90"
          animate={{ opacity: [0.3, 0.9, 0.3] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
        >
          WSP
        </motion.div>

        <div className="relative w-14 h-14">
          <svg className="w-14 h-14 -rotate-90" viewBox="0 0 56 56">
            <circle cx="28" cy="28" r="24" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="2" />
            <circle
              cx="28"
              cy="28"
              r="24"
              fill="none"
              stroke="url(#loadingGradient)"
              strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - loadPercent / 100)}
              style={{ transition: 'stroke-dashoffset 0.15s linear' }}
            />
            <defs>
              <linearGradient id="loadingGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#7c6fff" />
                <stop offset="100%" stopColor="#b79bff" />
              </linearGradient>
            </defs>
          </svg>
          <span className="absolute inset-0 flex items-center justify-center text-white/50 text-xs font-mono tabular-nums">
            {loadPercent}
          </span>
        </div>

        <p className="text-white/25 text-[10px] tracking-[0.3em] uppercase fade-pulse">
          Loading experience
        </p>
      </div>
    </motion.div>
  );
}

// ─── Footer ─────────────────────────────────────────────────────────
function Footer() {
  return (
    <footer className="relative z-10 py-20 px-6 md:px-16 bg-[#050505]">
      <div className="absolute top-0 left-8 right-8 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          <div className="md:col-span-2 flex flex-col gap-4">
            <span className="text-white font-black text-2xl tracking-tighter">WSP</span>
            <p className="text-white/35 text-sm leading-relaxed max-w-sm font-light">
              Engineering the future of wireless peripherals. Built for those who demand more.
            </p>
            <div className="flex items-center gap-3 mt-1">
              {['X', 'IG', 'YT'].map((s) => (
                <button
                  key={s}
                  className="w-9 h-9 rounded-full border border-white/10 flex items-center justify-center text-white/30 hover:text-white/70 hover:border-white/25 hover:bg-white/5 text-xs transition-all duration-300 active:scale-90"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {[
            { title: 'Product', links: ['Technology', 'Design', 'Specifications', 'Compatibility'] },
            { title: 'Company', links: ['About', 'Press', 'Careers', 'Contact'] },
          ].map(({ title, links }) => (
            <div key={title} className="flex flex-col gap-4">
              <span className="text-white/60 text-xs font-semibold tracking-[0.2em] uppercase">{title}</span>
              <ul className="flex flex-col gap-2.5">
                {links.map((l) => (
                  <li key={l}>
                    <button className="text-white/30 text-sm hover:text-white/60 transition-colors duration-300 font-light">
                      {l}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-8">
          <p className="text-white/15 text-xs font-light tracking-wide">&copy; 2025 WSP Technology. All rights reserved.</p>
          <div className="flex items-center gap-6 text-white/15 text-xs">
            <button className="hover:text-white/30 transition-colors duration-300">Privacy</button>
            <button className="hover:text-white/30 transition-colors duration-300">Terms</button>
          </div>
        </div>
      </div>
    </footer>
  );
}

// ─── Float-to-top button ────────────────────────────────────────────
function FloatToTop({ scrollYProgress }: { scrollYProgress: MotionValue<number> }) {
  const opacity = useTransform(scrollYProgress, [0.7, 0.8, 0.85, 1], [0, 0, 1, 1]);
  const y = useTransform(scrollYProgress, [0.7, 0.8, 0.85, 1], [20, 20, 0, 0]);

  return (
    <motion.button
      className="fixed bottom-8 right-8 z-50 w-10 h-10 rounded-full glass flex items-center justify-center text-white/50 hover:text-white/80 hover:bg-white/10 transition-all duration-300"
      style={{ opacity, y, willChange: 'transform, opacity' }}
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Scroll to top"
    >
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M7 11.5V2.5M7 2.5L2.5 7M7 2.5L11.5 7" />
      </svg>
    </motion.button>
  );
}

// ─── Main Component ─────────────────────────────────────────────────
export default function MouseScroll() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imagesRef = useRef<HTMLImageElement[]>([]);
  const currentFrameRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  const [loadedCount, setLoadedCount] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  // Silky smooth spring
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 80,
    damping: 30,
    restDelta: 0.0001,
  });

  // ── Draw frame on canvas ──────────────────────────────────────
  const drawFrame = useCallback((index: number) => {
    const canvas = canvasRef.current;
    const img = imagesRef.current[index];
    if (!canvas || !img || !img.complete || img.naturalWidth === 0) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height } = canvas;

    ctx.fillStyle = '#050505';
    ctx.fillRect(0, 0, width, height);

    const imgAspect = img.naturalWidth / img.naturalHeight;
    const canvasAspect = width / height;

    let drawW: number, drawH: number;

    if (imgAspect > canvasAspect) {
      drawW = width;
      drawH = width / imgAspect;
    } else {
      drawH = height;
      drawW = height * imgAspect;
    }

    const drawX = (width - drawW) / 2;
    const drawY = (height - drawH) / 2;

    ctx.drawImage(img, drawX, drawY, drawW, drawH);
  }, []);

  // ── Resize handler ────────────────────────────────────────────
  useEffect(() => {
    const handleResize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const dpr = window.devicePixelRatio || 1;
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.scale(dpr, dpr);
      drawFrame(currentFrameRef.current);
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [drawFrame]);

  // ── Preload all frames ────────────────────────────────────────
  useEffect(() => {
    let loaded = 0;
    const images: HTMLImageElement[] = [];

    for (let i = 1; i <= TOTAL_FRAMES; i++) {
      const img = new Image();
      img.src = FRAME_PATH(i);
      img.onload = () => {
        loaded++;
        setLoadedCount(loaded);
        if (loaded === TOTAL_FRAMES) {
          setIsLoaded(true);
          currentFrameRef.current = 0;
          drawFrame(0);
        }
      };
      img.onerror = () => {
        loaded++;
        setLoadedCount(loaded);
        if (loaded === TOTAL_FRAMES) setIsLoaded(true);
      };
      images.push(img);
    }

    imagesRef.current = images;
  }, [drawFrame]);

  // ── Scroll to frame mapping ───────────────────────────────────
  useEffect(() => {
    const unsubscribe = smoothProgress.on('change', (progress) => {
      const frameIndex = Math.min(
        Math.floor(progress * (TOTAL_FRAMES - 1)),
        TOTAL_FRAMES - 1
      );
      const clampedIndex = Math.max(0, frameIndex);

      if (clampedIndex !== currentFrameRef.current) {
        currentFrameRef.current = clampedIndex;
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
        rafRef.current = requestAnimationFrame(() => {
          drawFrame(clampedIndex);
        });
      }
    });

    return () => {
      unsubscribe();
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [smoothProgress, drawFrame]);

  return (
    <>
      <ProgressBar scrollYProgress={scrollYProgress} />

      <Nav scrollYProgress={scrollYProgress} />

      {/* ── LOADING SCREEN ─────────────────────────────────────── */}
      <LoadingScreen loadedCount={loadedCount} isLoaded={isLoaded} />

      {/* ── STICKY SCROLL SECTION ──────────────────────────────── */}
      <div
        ref={containerRef}
        className="relative canvas-container"
        style={{ height: '400vh' }}
      >
        <div className="sticky top-0 h-screen w-full overflow-hidden canvas-container">
          {/* Ambient glow behind canvas */}
          <AmbientGlow scrollYProgress={scrollYProgress} />

          <canvas
            ref={canvasRef}
            className="block w-full h-full relative z-[1]"
            style={{ imageRendering: 'auto' }}
          />

          {/* Text overlays */}
          {isLoaded &&
            STORY_SECTIONS.map((section) => (
              <StoryText
                key={section.id}
                section={section}
                scrollYProgress={scrollYProgress}
              />
            ))}

          {isLoaded && <ScrollHint scrollYProgress={scrollYProgress} />}

          {/* Vignette overlay */}
          <div
            className="absolute inset-0 pointer-events-none z-10"
            style={{
              background: 'radial-gradient(ellipse at center, transparent 35%, rgba(5,5,5,0.7) 100%)',
            }}
          />
        </div>
      </div>

      <Footer />
      <FloatToTop scrollYProgress={scrollYProgress} />
    </>
  );
}
