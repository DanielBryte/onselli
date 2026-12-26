"use client";

import { useRef, useState, useEffect } from "react";
import styles from "./deck.module.css";

const pdf = "/Onselli-Pitch-Deck.pdf";

export default function DeckViewer() {
  const panel = useRef<HTMLElement>(null);
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    const update = () => setFullscreen(document.fullscreenElement === panel.current);
    document.addEventListener("fullscreenchange", update);
    return () => document.removeEventListener("fullscreenchange", update);
  }, []);

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (panel.current?.requestFullscreen) await panel.current.requestFullscreen();
      else window.open(pdf, "_blank", "noopener,noreferrer");
    } catch {
      window.open(pdf, "_blank", "noopener,noreferrer");
    }
  }

  return (
    <section ref={panel} className={styles.viewer} aria-label="Investor presentation viewer">
      <div className={styles.toolbar}>
        <div className={styles.document}>
          <span className={styles.fileIcon} aria-hidden="true">PDF</span>
          <div><strong>Pitch presentation</strong><small>Onselli · PDF document</small></div>
        </div>
        <div className={styles.tools}>
          <a href={pdf} target="_blank" rel="noopener noreferrer">Open PDF <span aria-hidden="true">↗</span></a>
          <button type="button" onClick={toggleFullscreen} aria-label={fullscreen ? "Exit fullscreen" : "Enter fullscreen"} title={fullscreen ? "Exit fullscreen" : "Enter fullscreen"}>
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              {fullscreen ? <path d="M9 3v6H3m12-6v6h6M3 15h6v6m6 0v-6h6" /> : <path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5" />}
            </svg>
          </button>
        </div>
      </div>
      <div className={styles.frame}>
        <iframe src={pdf + "#view=FitH"} title="Onselli investor pitch deck PDF" />
      </div>
      <p className={styles.fallback}>Having trouble viewing the deck? <a href={pdf} target="_blank" rel="noopener noreferrer">Open the PDF directly</a>.</p>
    </section>
  );
}
