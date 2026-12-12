"use client";
import { useMemo, useState } from "react";
import { ALL_CARDS, DECKS, seededShuffle } from "@/lib/study";
import { useStore } from "@/lib/store";
import { sfx } from "@/lib/sfx";
import Icon from "../Icon";

/* Flashcards - flip, then mark known or keep for review. */
export default function FlashcardsView() {
  const S = useStore();
  const [deck, setDeck] = useState("SQL");
  const [seed, setSeed] = useState(7);
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const cards = useMemo(
    () => seededShuffle(ALL_CARDS.filter((c) => c.deck === deck), seed),
    [deck, seed]
  );
  const card = cards[i % Math.max(cards.length, 1)];
  const known = cards.filter((c) => S.state.cards[c.id] === "known").length;

  const pick = (value) => {
    if (!card) return;
    if (value === "known") { sfx.correct(); S.addXp(5); } else sfx.tap();
    S.markCard(card.id, value);
    S.touchStreak();
    setFlipped(false);
    setI((n) => (n + 1) % cards.length);
  };

  return (
    <>
      <div className="card">
        <div className="eyebrow">Recall</div>
        <h1 style={{ marginBottom: 8 }}>Flashcards</h1>
        <p className="lede">{ALL_CARDS.length} cards across the whole course. Say the answer out loud before you flip -
          recognising an answer is not the same as being able to give one.</p>
        <div className="pill-row">
          {DECKS.map((d) => (
            <button key={d} className={"pill" + (d === deck ? " on" : "")}
              onClick={() => { sfx.tap(); setDeck(d); setI(0); setFlipped(false); }}>
              {d}
            </button>
          ))}
        </div>
      </div>

      {card ? (
        <>
          <div className="deck">
            <div className="fcard" onClick={() => { sfx.pop(); setFlipped(!flipped); }}>
              <span className="idx">{(i % cards.length) + 1} / {cards.length}</span>
              {flipped
                ? <div className="fside"><div className="eyebrow">Answer</div><div className="a">{card.a}</div></div>
                : <div className="fside"><div className="eyebrow n">{card.deck}</div><div className="q">{card.q}</div></div>}
              <span className="flip-hint">{flipped ? "tap to see the question" : "tap to flip"}</span>
            </div>
          </div>
          <div className="deck-nav">
            <button className="btn sec" onClick={() => { sfx.tap(); setFlipped(false); setI((n) => (n - 1 + cards.length) % cards.length); }}>
              <Icon name="arrowL" className="ico-sm" />
            </button>
            <button className="btn sec" onClick={() => pick("review")}>Keep for review</button>
            <button className="btn acc" onClick={() => pick("known")}>I knew it · +5 XP</button>
            <span className="sp" />
            <button className="btn ghost" onClick={() => { sfx.tap(); setSeed(Math.floor(Math.random() * 9999)); setI(0); setFlipped(false); }}>
              <Icon name="repeat" className="ico-sm" /> Shuffle
            </button>
          </div>
          <div className="card quiet" style={{ marginTop: 18 }}>
            <div className="row">
              <Icon name="check" className="ico-sm" style={{ stroke: "var(--acc)" }} />
              <span className="note">{known} of {cards.length} marked known in this deck</span>
              <span className="sp" />
              <span className="mini-bar" style={{ width: 160 }}><i style={{ width: Math.round((100 * known) / cards.length) + "%" }} /></span>
            </div>
          </div>
        </>
      ) : <div className="card">No cards in this deck yet.</div>}
    </>
  );
}
