import { useEffect, useMemo, useRef, useState } from "react";
import { Link2 } from "lucide-react";
import type { Mapping, Reply, Side } from "../engine/types";
import { Language, CopyButton, Steps } from "./controls";
import { codeLines, covers } from "./Learn";
import type { LearnCard } from "./LearnCardSwap";

// Reuse a single engine for the library. Only link spans for the exact recorded Rust.
export function useExampleMappings(cards: LearnCard[]) {
  const [mappings, setMappings] = useState<Record<string, Mapping[]> | null>(null);
  useEffect(() => {
    const worker = new Worker(new URL("../engine/worker.ts", import.meta.url), { type: "module" });
    const results: Record<string, Mapping[]> = {};
    let remaining = cards.length;
    function finish() {
      setMappings(results);
      worker.terminate();
    }
    worker.onerror = finish;
    worker.onmessage = ({ data: { id, data } }: MessageEvent<Reply>) => {
      const card = cards[id];
      if (data?.rust === card.rust) results[card.id] = data.mappings;
      if (--remaining === 0) finish();
    };
    cards.forEach(({ source }, id) => worker.postMessage({ id, source }));
    return () => worker.terminate();
  }, [cards]);
  return mappings;
}

export function ExampleComparison({ card, mappings = [], expanded = false, previewLines = 3 }: {
  card: LearnCard;
  mappings?: Mapping[];
  expanded?: boolean;
  previewLines?: number;
}) {
  const [index, select] = useState(expanded ? 0 : -1);
  const current = mappings[index];
  const pair = useRef<HTMLDivElement>(null);
  const code = useMemo(() => ({
    python: codeLines(card.source, "python"),
    rust: codeLines(card.rust, "rust"),
  }), [card]);

  function reveal(mapping: Mapping, side: Side) {
    const pane = pair.current?.querySelector<HTMLElement>(`[data-language="${side}"] pre`);
    const line = pane?.children[mapping[side].start.line - 1] as HTMLElement | undefined;
    if (!pane || !line) return;
    if (line.offsetTop < pane.scrollTop || line.offsetTop + line.offsetHeight > pane.scrollTop + pane.clientHeight) {
      pane.scrollTop = line.offsetTop - pane.clientHeight / 3;
    }
  }

  function step(next: number) {
    select(next);
    reveal(mappings[next], "python");
    reveal(mappings[next], "rust");
  }

  return <>
    <div ref={pair} className="example-pair" onPointerLeave={() => { if (!expanded) select(-1); }}>
      {(["python", "rust"] as const).map(side => {
        const lines = code[side];
        // Show paired excerpts even when Rust inserts a main function or helper code.
        const numbers = lines.map((_, i) => i + 1);
        const visible = expanded ? numbers : mappings.length
          ? mappings.slice(0, previewLines).map(m => m[side].start.line)
          : numbers.slice(0, previewLines);
        return <section key={side} data-language={side}>
          <div className="example-language">
            <Language side={side} />{side === "python" ? "Python" : "Rust"}
            {expanded && <CopyButton text={side === "python" ? card.source : card.rust} ariaLabel={`Copy ${side}`} />}
          </div>
          <pre tabIndex={expanded ? 0 : undefined} aria-label={`${side} code`}>{visible.map(line => {
            const match = mappings.findIndex(m => covers(m, side, line));
            return <code key={line} data-line={line}
              className={current && covers(current, side, line) ? "linked" : undefined}
              onPointerEnter={event => {
                if (event.pointerType === "touch") return;
                if (match < 0) return;
                select(match);
                if (expanded) reveal(mappings[match], side === "python" ? "rust" : "python");
              }}
              onClick={expanded && match >= 0 ? () => step(match) : undefined}
            >{lines[line - 1]}</code>;
          })}</pre>
        </section>;
      })}
    </div>
    {expanded && mappings.length > 0 && <div className="example-steps">
      <div>
        <Link2 aria-hidden="true" />
        <strong>{current?.title}</strong>
        <Steps index={index} total={mappings.length} onChange={step} />
      </div>
      <p aria-live="polite">{current?.explanation}</p>
    </div>}
  </>;
}
