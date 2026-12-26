"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Maximize, Minimize, LayoutGrid, House, Mail } from "lucide-react";
import styles from "./deck.module.css";

const titles = [
  "Introduction", "The problem", "Creator challenges", "Our solution",
  "Onselli features", "The platform", "Market size", "Target users",
  "Traction", "Business model", "Competition", "Go to market",
  "Revenue projection", "The team", "The ask", "Thank you"
];
const slides = titles.map((title, i) => ({
  title, src: "/deck-slides/slide-" + String(i + 1).padStart(2, "0") + ".webp?v=20261226-2"
}));

export default function DeckViewer() {
  const panel = useRef<HTMLElement>(null);
  const touchStart = useRef<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [current, setCurrent] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [theater, setTheater] = useState(false);
  const [overview, setOverview] = useState(false);
  const [visible, setVisible] = useState(true);
  const [focused, setFocused] = useState(false);

  const reveal = useCallback(() => {
    setVisible(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setVisible(false), 3500);
  }, []);

  const go = useCallback((index: number) => {
    setCurrent(Math.max(0, Math.min(slides.length - 1, index)));
    setOverview(false);
    reveal();
  }, [reveal]);

  useEffect(() => {
    reveal();
    const update = () => setFullscreen(document.fullscreenElement === panel.current);
    document.addEventListener("fullscreenchange", update);
    return () => {
      document.removeEventListener("fullscreenchange", update);
      if (timer.current) clearTimeout(timer.current);
    };
  }, [reveal]);

  useEffect(() => {
    const keydown = (event: KeyboardEvent) => {
      if (event.key === "Escape") { setTheater(false); setOverview(false); return; }
      if (overview || (event.target instanceof HTMLElement && event.target.closest("input, textarea, select, [contenteditable=true]"))) return;
      if (event.key === "ArrowRight" || event.key === "PageDown") { event.preventDefault(); go(current + 1); }
      else if (event.key === "ArrowLeft" || event.key === "PageUp") { event.preventDefault(); go(current - 1); }
      else if (event.key === "Home") { event.preventDefault(); go(0); }
      else if (event.key === "End") { event.preventDefault(); go(slides.length - 1); }
    };
    document.addEventListener("keydown", keydown);
    return () => document.removeEventListener("keydown", keydown);
  }, [current, go, overview]);

  async function toggleFullscreen() {
    try {
      if (theater) setTheater(false);
      else if (document.fullscreenElement) await document.exitFullscreen();
      else if (panel.current?.requestFullscreen) await panel.current.requestFullscreen();
      else setTheater(true);
    } catch { setTheater(true); }
    reveal();
  }

  const showControls = visible || focused || overview;
  return (
    <section ref={panel} className={styles.viewer + (theater ? " " + styles.theater : "")}
      aria-label="Onselli investor presentation" onPointerMove={reveal} onPointerDown={reveal}>
      <nav className={styles.siteNav} aria-label="Onselli navigation">
        <a href="/" className={styles.homeLink}><House size={16} /><span>Home</span></a>
        <a href="/contact" className={styles.contactLink}><Mail size={16} /><span>Contact</span></a>
      </nav>
      {overview ? (
        <div className={styles.overview}>
          {slides.map((slide, index) => (
            <button type="button" key={slide.src} onClick={() => go(index)} aria-label={"Go to slide " + (index + 1) + ": " + slide.title}>
              <img src={slide.src} alt="" loading="lazy" />
              <span>{index + 1}. {slide.title}</span>
            </button>
          ))}
        </div>
      ) : (
        <div className={styles.stage}
          onTouchStart={event => { touchStart.current = event.touches[0]?.clientX ?? null; }}
          onTouchEnd={event => {
            if (touchStart.current === null) return;
            const delta = (event.changedTouches[0]?.clientX ?? touchStart.current) - touchStart.current;
            if (Math.abs(delta) > 50) go(current + (delta < 0 ? 1 : -1));
            touchStart.current = null;
          }}>
          <img className={styles.slide} src={slides[current]!.src}
            alt={"Slide " + (current + 1) + ": " + slides[current]!.title} />
        </div>
      )}
      <nav aria-label="Presentation controls" className={styles.controls + (showControls ? " " + styles.shown : "")}
        onFocus={() => setFocused(true)} onBlur={event => {
          if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
        }}>
        <button type="button" onClick={() => go(current - 1)} disabled={current === 0} aria-label="Previous slide"><ChevronLeft size={20} /></button>
        <span className={styles.counter} aria-live="polite">{current + 1} / {slides.length}</span>
        <button type="button" onClick={() => go(current + 1)} disabled={current === slides.length - 1} aria-label="Next slide"><ChevronRight size={20} /></button>
        <span className={styles.divider} />
        <button type="button" onClick={() => { setOverview(!overview); reveal(); }} aria-pressed={overview} aria-label="Slide overview" title="Slide overview"><LayoutGrid size={18} /></button>
        <button type="button" onClick={toggleFullscreen} aria-label={fullscreen || theater ? "Exit fullscreen" : "Enter fullscreen"} title={fullscreen || theater ? "Exit fullscreen" : "Enter fullscreen"}>
          {fullscreen || theater ? <Minimize size={19} /> : <Maximize size={19} />}
        </button>
      </nav>
    </section>
  );
}



