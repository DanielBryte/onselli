import type { Metadata } from "next";
import DeckViewer from "./DeckViewer";

export const metadata: Metadata = {
  title: "Investor Deck",
  description: "View the Onselli investor pitch presentation.",
};

export default function DeckPage() {
  return <main><DeckViewer /></main>;
}
