import type { Metadata } from "next";
import DeckViewer from "./DeckViewer";
import styles from "./deck.module.css";

export const metadata: Metadata = {
  title: "Investor Deck",
  description: "Explore Onselli's investor presentation and learn how we help creators build businesses around their expertise.",
  openGraph: {
    title: "Onselli Investor Deck",
    description: "The Onselli investor presentation.",
    url: "https://onselli.com/deck",
  },
};

export default function DeckPage() {
  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <a className={styles.brand} href="/" aria-label="Onselli home">
            <img className={styles.mark} src="/logo.png" alt="" width="36" height="36" /> Onselli
          </a>
          <a className={styles.home} href="/">Back to website <span aria-hidden="true">↗</span></a>
        </div>
      </header>
      <div className={styles.content}>
        <section className={styles.intro}>
          <div>
            <div className={styles.eyebrow}><span /> Investor relations</div>
            <h1>Onselli investor deck</h1>
            <p>Explore our vision for a world where creators can turn their expertise into thriving businesses.</p>
          </div>
          <div className={styles.introActions}>
            <a className={styles.download} href="/Onselli-Pitch-Deck.pdf" download="Onselli-Pitch-Deck.pdf">Download PDF <span aria-hidden="true">↓</span></a>
          </div>
        </section>
        <DeckViewer />
        <footer className={styles.footer}>
          <span>© Onselli</span>
          <a href="/contact">Contact Onselli <span aria-hidden="true">↗</span></a>
        </footer>
      </div>
    </main>
  );
}

