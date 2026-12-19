"use client";
import { useMemo, useState } from "react";

// A simplified version of AidFlow's first step: scan the request text for serious words and
// suggest a severity. The real app also checks a photo of the damage with a machine learning
// model, and a coordinator always makes the final call.

type Level = 1 | 2 | 3 | 4;

const WORDS: Record<Exclude<Level, 4>, string[]> = {
  1: ["trapped", "drowning", "not breathing", "unconscious", "insulin", "bleeding", "chest pain", "roof", "collapsed"],
  2: ["injured", "hurt", "elderly", "baby", "oxygen", "medication", "rising water", "no heat"],
  3: ["shelter", "food", "water", "power", "diapers", "blankets"],
};

const SAMPLES = [
  "Family of four on the roof, water still rising, two kids",
  "My neighbor is diabetic and ran out of insulin, roads are flooded",
  "Elderly couple with no heat since last night",
  "Need food and water for 6 people at the church",
  "Tree down across the driveway, everyone is fine",
];

const QUEUE = [
  { text: "Man trapped in car under the bridge on Allisonville Rd", level: 1 as Level },
  { text: "Injured woman at the school gym, ankle may be broken", level: 2 as Level },
  { text: "Shelter needed for 3 adults after basement flooded", level: 3 as Level },
  { text: "Fallen branches blocking the sidewalk", level: 4 as Level },
];

function score(text: string): { level: Level; hits: string[] } {
  const t = text.toLowerCase();
  for (const lvl of [1, 2, 3] as const) {
    const hits = WORDS[lvl].filter((w) => t.includes(w));
    if (hits.length) return { level: lvl, hits };
  }
  return { level: 4, hits: [] };
}

function Marked({ text, hits }: { text: string; hits: string[] }) {
  if (!hits.length) return <>{text}</>;
  const re = new RegExp(`(${hits.map((h) => h.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "gi");
  return <>{text.split(re).map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : <span key={i}>{part}</span>))}</>;
}

const LABEL: Record<Level, string> = { 1: "Someone could die", 2: "", 3: "", 4: "It can wait" };

export function TriageDemo() {
  const [text, setText] = useState(SAMPLES[0]);
  const result = useMemo(() => score(text), [text]);
  const queue = useMemo(() => {
    const mine = { text: text.trim() || "Your request", level: result.level, mine: true };
    return [...QUEUE.map((q) => ({ ...q, mine: false })), mine].sort((a, b) => a.level - b.level);
  }, [text, result.level]);

  return (
    <div className="triage">
      <div className="triage-in stack-sm">
        <label htmlFor="triage-text" className="triage-label">Write a help request</label>
        <textarea id="triage-text" rows={3} value={text} onChange={(e) => setText(e.target.value)} />
        <div className="triage-samples" role="group" aria-label="Example requests">
          {SAMPLES.map((s) => (
            <button key={s} type="button" className="chip" aria-pressed={s === text} onClick={() => setText(s)}>{s}</button>
          ))}
        </div>
        <div className={`triage-result s${result.level}`} aria-live="polite">
          <span className="sev">S{result.level}</span>
          <div>
            <b>Suggested severity{LABEL[result.level] ? `: ${LABEL[result.level]}` : ""}</b>
            <p>{result.hits.length ? <>Serious words found: {result.hits.map((h) => <mark key={h}>{h}</mark>)}</> : "No serious words found."}</p>
          </div>
        </div>
      </div>
      <div className="triage-queue">
        <div className="tq-head"><span>Queue</span><span>Most urgent first</span></div>
        <ol>
          {queue.map((q, i) => (
            <li key={i} className={q.mine ? "mine" : undefined}>
              <span className={`sev s${q.level}`}>S{q.level}</span>
              <span className="tq-text">{q.mine ? <Marked text={q.text} hits={result.hits} /> : q.text}</span>
              {q.mine && <span className="tq-tag">Yours</span>}
            </li>
          ))}
        </ol>
      </div>
      <p className="triage-note">A simplified demo of the keyword check only. The real AidFlow also checks a photo of the damage with a machine learning model, and a coordinator always picks the final severity.</p>
    </div>
  );
}
