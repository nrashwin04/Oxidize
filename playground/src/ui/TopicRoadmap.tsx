import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type RefObject,
} from "react";
import {
  ArrowRight,
  Check,
  Circle,
  X,
  Search,
  ExternalLink,
} from "lucide-react";
import { Fleck, type Mode } from "../fleck/Fleck";
import walk from "../fleck/Fleck-Walk.json";
import {
  chapters,
  completedChapters,
  finish,
  layout,
  pawPosition,
  point,
  ready,
  stage,
  appendix,
} from "./chapters";
import {
  confirmations,
  readAll,
  saveConfirmed,
  remember,
  previousChapter,
  temporary,
} from "./topicProgress";
import { MapDisc } from "./MapDisc";
import { LearnNavigation } from "./LearnNavigation";
import "./topic-roadmap.css";

type Route = ReturnType<typeof layout>;
const phoneTitles = [
  "First steps", "Guessing game", "Core ideas", "Ownership", "Structs",
  "Enums", "Modules", "Collections", "Errors", "Traits and lifetimes",
  "Tests", "CLI project", "Iterators and closures", "Cargo", "Smart pointers",
  "Threads", "Async Rust", "Objects", "Patterns", "Advanced Rust", "Web server",
];
function Walker({
  map,
  target,
  motion,
  mastered,
  celebrating,
  viewport,
  travelTarget,
}: {
  map: Route;
  target: number;
  motion: Mode;
  mastered: boolean;
  celebrating: boolean;
  viewport: RefObject<HTMLDivElement | null>;
  travelTarget: RefObject<number | undefined>;
}) {
  const el = useRef<HTMLDivElement>(null);
  const position = useRef(target);
  useLayoutEffect(() => {
    const sprite = el.current;
    if (!sprite) {
      position.current = target;
      travelTarget.current = undefined;
      return;
    }
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const scale = map.spriteHeight / 25;
    const size = 48 * scale;
    sprite.style.width = sprite.style.height = size + "px";
    function follow(y: number) {
      const box = viewport.current;
      if (!box || travelTarget.current !== target) return;
      const top = box.scrollTop;
      const margin = Math.min(box.clientHeight / 4, size + 20);
      const min = top + margin;
      const max = top + box.clientHeight - margin;
      if (y < min) box.scrollTop += y - min;
      if (y > max) box.scrollTop += y - max;
    }
    function paint(x: number, y: number, direction: number, time?: number) {
      const standing = time === undefined;
      sprite!.classList.toggle("standing", standing);
      const clip = walk.animations[direction > 0 ? "walk-right" : "walk-left"];
      const cycle = clip.frames.reduce((ms, f) => ms + f.durationMs, 0);
      let elapsed = (time ?? 0) % cycle;
      const f =
        clip.frames.find((frame) => (elapsed -= frame.durationMs) < 0) ??
        clip.frames[0];
      // The original idle pose is cell (0,0). In both sheets row 35
      // is the last opaque row, so the bottom edge of the paws is 36.
      sprite!.style.backgroundPosition = standing
        ? "0 0"
        : -f.x * scale + "px " + -f.y * scale + "px";
      sprite!.style.transform =
        "translate3d(" +
        Math.round(x - size / 2) +
        "px," +
        Math.round(y - 36 * scale) +
        "px,0)";
      sprite!.dataset.direction = direction > 0 ? "right" : "left";
      follow(y);
    }
    function rest() {
      cancelAnimationFrame(frame);
      const { x, y, direction } = pawPosition(map, target, 0);
      paint(x, y, direction);
      position.current = target;
      travelTarget.current = undefined;
    }
    const start = position.current;

    if (target <= start || reduced.matches || motion !== "animated") {
      rest();
      return;
    }
    const steps = target - start;
    const from = Math.floor(start);
    const turning = map.nodes[from].x === map.nodes[from + 1].x;
    const duration =
      steps === 1 ? (turning ? 2400 : 1200) : Math.min(3600, steps * 1000);
    const begin = performance.now();
    function tick(now: number) {
      const t = Math.max(0, Math.min(1, (now - begin) / duration));
      if (t >= 1) {
        rest();
        return;
      }
      const progress = start + t * steps;
      position.current = progress;
      const segment = Math.floor(progress);
      const point = pawPosition(map, segment, progress - segment);
      paint(point.x, point.y, point.direction, now - begin);
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    reduced.addEventListener("change", rest);
    return () => {
      cancelAnimationFrame(frame);
      reduced.removeEventListener("change", rest);
    };
  }, [map, motion, target, travelTarget, viewport]);
  if (motion === "hidden") return null;
  return (
    <div
      ref={el}
      className="route-fleck"
      role="img"
      aria-label="Fleck"
      style={
        {
          "--walk-sheet":
            "url(" + import.meta.env.BASE_URL + "fleck/" + walk.image + ")",
        } as CSSProperties
      }
    >
      <Fleck
        motion={motion}
        preview
        clip={mastered || celebrating ? "success" : "idle"}
      />
      {mastered && <span className="map-crown" />}
    </div>
  );
}

export function TopicRoadmap({ motion }: { motion: Mode }) {
  const [ids, setIds] = useState(readAll);
  const [confirmed, setConfirmed] = useState(confirmations);
  const done = completedChapters(ids, confirmed);
  const mastered = done.length === chapters.length;
  const current = chapters.find((c) => !done.includes(c.number))?.number ?? 21;
  const [selected, select] = useState(() => {
    if (!mastered && ready(chapters[current - 1], ids)) return current;
    return chapters[previousChapter() - 1]?.number ?? current;
  });
  const chapter = chapters[selected - 1];
  const next = chapter.lessons.find((l) => !ids.includes(l.id));
  const count = chapter.lessons.filter((l) => ids.includes(l.id)).length;
  const finished = done.includes(selected);
  const [search, setSearch] = useState(false);
  const [term, setTerm] = useState("");
  const [before, restore] = useState<number[]>();
  const restoring = !!before;
  const [celebrating, celebrate] = useState(false);
  const board = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const travelTarget = useRef<number | undefined>(undefined);
  const dialog = useRef<HTMLDialogElement>(null);
  const [map, resize] = useState<Route>(() => layout(1440, 660));
  const pct = Math.round((done.length / 21) * 100);
  const refresh = () => {
    setIds(readAll());
    setConfirmed(confirmations());
  };
  useEffect(() => {
    window.addEventListener("storage", refresh);
    return () => window.removeEventListener("storage", refresh);
  }, []);
  useLayoutEffect(() => {
    const root = board.current!;
    function measure() {
      const { clientWidth: w, clientHeight: h } = root;
      if (w && h)
        resize((old) =>
          old?.width === w && old.height === h ? old : layout(w, h),
        );
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => {
    if (!map) return;
    const box = viewport.current;
    if (!box || travelTarget.current === selected - 1) return;
    const y = map.nodes[selected - 1].y;
    if (y < box.scrollTop + 95 || y > box.scrollTop + box.clientHeight - 95)
      box.scrollTo({ top: y - box.clientHeight / 2, behavior: "instant" });
  }, [map, selected]);
  useEffect(() => {
    if (restoring || celebrating) {
      const id = setTimeout(() => {
        restore(undefined);
        celebrate(false);
      }, 1800);
      return () => clearTimeout(id);
    }
  }, [restoring, celebrating]);
  function show(n: number, find = false) {
    remember(n);
    select(n);
    setSearch(find);
    setTerm("");
    if (!dialog.current?.open) dialog.current?.showModal();
  }
  function open(item: (typeof chapter.lessons)[number]) {
    dialog.current?.close();
    location.hash = "/learn/" + item.id;
  }
  function complete() {
    const lessons = readAll();
    if (!ready(chapter, lessons)) {
      refresh();
      return;
    }
    const after = finish(chapter, lessons, confirmations());
    const target =
      chapters.find((c) => !after.includes(c.number))?.number ?? 21;
    const animated = motion === "animated" && !matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (animated && target > current) travelTarget.current = target - 1;
    saveConfirmed(after);
    setIds(lessons);
    setConfirmed(after);
    select(target);
    remember(target);
    if (animated) {
      if (after.length === 21) restore(done);
      else celebrate(true);
    }
    dialog.current?.close();
  }
  const oldCurrent =
    chapters.find((c) => !before?.includes(c.number))?.number ?? 21;
  const action = finished
    ? "Review chapter"
    : ready(chapter, ids)
      ? "Complete chapter"
      : count
        ? "Continue chapter"
        : "Start chapter";
  function proceed() {
    if (finished) show(selected);
    else if (next) open(next);
    else complete();
  }
  const results = (search ? chapters : [chapter]).flatMap((c) =>
    c.lessons
      .filter((l) =>
        [c.title, l.number, l.title, ...l.pairs.map((p) => p.title)]
          .join(" ")
          .toLowerCase()
          .includes(term.trim().toLowerCase()),
      )
      .map((item) => ({ c, item })),
  );
  return (
    <main
      className={
        "roadmap" +
        (mastered ? " mastered" : "") +
        (restoring ? " restoring" : "") +
        (motion !== "animated" ? " still" : "")
      }
      aria-label="Learn Rust roadmap"
    >
      <LearnNavigation
          onReselect={() => {
            select(current);
            remember(current);
            board.current
              ?.querySelector<HTMLElement>("[aria-current=step]")
              ?.scrollIntoView({ block: "center" });
          }}
        >
        <button
          aria-label="Search topics"
          title="Search topics"
          onClick={() => show(selected, true)}
        >
          <Search size={17} />
        </button>
        <a
          className="book-appendix"
          href={appendix}
          target="_blank"
          rel="noreferrer"
        >
          Appendix <ExternalLink size={14} />
        </a>
        <div className="route-progress" aria-live="polite">
          {done.length} of 21 chapters · {pct}%
          <progress
            aria-label="Chapter progress"
            max={21}
            value={done.length}
          />
        </div>
      </LearnNavigation>
      <div ref={viewport} className="route-scroll">
        <div ref={board} className="route-board">
          {map && (
            <>
              <svg
                className="map-track"
                width={map.width}
                height={map.height}
                aria-hidden="true"
              >
                {map.edges.map((edge, i) => {
                  const a = map.nodes[i],
                    b = map.nodes[i + 1],
                    p = point(map, i, 0.5);
                  const kind = done.includes(i + 1)
                    ? stage(i + 1, current, done)
                    : "iron";
                  const angle =
                    a.x === b.x
                      ? 90
                      : (Math.atan2(1.5 * (b.y - a.y), b.x - a.x) * 180) /
                        Math.PI;
                  return (
                    <g
                      key={i}
                      className={kind}
                      style={{
                        animationDelay: (p.x / map.width) * 1150 + "ms",
                      }}
                    >
                      <path
                        d={edge}
                        fill="none"
                        stroke="#080e18"
                        strokeWidth="16"
                        strokeLinejoin="round"
                      />
                      <path
                        d={edge}
                        fill="none"
                        stroke="var(--rim)"
                        strokeWidth="11"
                        strokeLinecap="round"
                      />
                      <path
                        d={edge}
                        fill="none"
                        stroke="var(--track)"
                        strokeWidth="7"
                        strokeLinecap="round"
                      />
                      <path
                        d="M-3 -3 L1 0 L-3 3"
                        transform={
                          "translate(" +
                          p.x +
                          " " +
                          p.y +
                          ") rotate(" +
                          angle +
                          ")"
                        }
                        stroke="var(--arrow)"
                        strokeWidth="2"
                        fill="none"
                      />
                    </g>
                  );
                })}
                {before && (
                  <g className="old-track">
                    {map.edges.map((edge, i) => (
                      <g
                        key={i}
                        className={
                          before.includes(i + 1)
                            ? stage(i + 1, oldCurrent, before)
                            : "iron"
                        }
                      >
                        <path
                          d={edge}
                          fill="none"
                          stroke="var(--rim)"
                          strokeWidth="12"
                        />
                        <path
                          d={edge}
                          fill="none"
                          stroke="var(--track)"
                          strokeWidth="8"
                        />
                      </g>
                    ))}
                  </g>
                )}
              </svg>
              {map.nodes.map(({ x, y }, i) => {
                const c = chapters[i],
                  n = i + 1,
                  kind = stage(n, current, done);
                return (
                  <button
                    key={n}
                    className="route-stop"
                    aria-label={
                      "Chapter " +
                      n +
                      ", " +
                      c.title +
                      (done.includes(n) ? ", completed" : "")
                    }
                    aria-current={
                      n === current && !mastered ? "step" : undefined
                    }
                    style={
                      {
                        left: x,
                        top: y,
                        width: map.diameter,
                        height: map.diameter,
                        "--label": map.dx * 0.97 + "px",
                        animationDelay: (x / map.width) * 1150 + "ms",
                      } as CSSProperties
                    }
                    onClick={() => show(n)}
                  >
                    <MapDisc n={n} kind={kind} checked={done.includes(n)} />
                    {before && (
                      <span className="old-face">
                        <MapDisc
                          n={n}
                          kind={stage(n, oldCurrent, before)}
                          checked={before.includes(n)}
                        />
                      </span>
                    )}
                    {kind === "active" && (
                      <span
                        className={
                          "route-next" + (x > map.width - 100 ? " flip" : "")
                        }
                      >
                        {done.length ? "NEXT" : "START"}
                      </span>
                    )}
                    <span className="route-caption">{map.width < 520 ? phoneTitles[i] ?? c.title : c.title}</span>
                  </button>
                );
              })}
              <Walker
                map={map}
                target={current - 1}
                motion={motion}
                mastered={mastered}
                celebrating={celebrating}
                viewport={viewport}
                travelTarget={travelTarget}
              />
            </>
          )}
        </div>
      </div>
      <div className="route-info">
        <div>
          <strong>
            {mastered ? "Roadmap mastered" : "Chapter " + selected}
          </strong>
          <b>{chapter.title}</b>
          <p>{chapter.description}</p>
          {temporary() && (
            <small>Progress is available for this visit only.</small>
          )}
        </div>
        <button className="route-count" onClick={() => show(selected)}>
          {count} of {chapter.lessons.length} subtopics
        </button>
        <button className="map-action" onClick={proceed}>
          {action}
          <ArrowRight size={16} />
        </button>
      </div>
      <dialog
        ref={dialog}
        className="chapter-panel"
        aria-label={search ? "Search topics" : chapter.title}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
        onClose={() => {
          setSearch(false);
          setTerm("");
        }}
      >
        <article>
          <div className="chapter-head">
            <strong>
              {search
                ? "Search topics"
                : "Chapter " + selected + " · " + chapter.title}
            </strong>
            <button aria-label="Close" onClick={() => dialog.current?.close()}>
              <X size={18} />
            </button>
          </div>
          {search ? (
            <input
              type="search"
              aria-label="Search topics"
              placeholder="Find a subtopic"
              autoFocus
              value={term}
              onChange={(e) => setTerm(e.target.value)}
            />
          ) : (
            <>
              <p>{chapter.description}</p>
              <p>
                {count} of {chapter.lessons.length} subtopics complete
              </p>
            </>
          )}
          {!results.length && <p role="status">No topics found.</p>}
          {results.map(({ c, item }) => {
            const content = (
              <>
                {ids.includes(item.id) ? (
                  <Check aria-label="Complete" size={17} />
                ) : (
                  <Circle size={15} />
                )}
                <span>
                  {item.number} {item.title}
                  {search && <small>{c.title}</small>}
                </span>
                <ArrowRight size={16} />
              </>
            );
            return (
              <a className="subtopic" key={item.id} href={"#/learn/" + item.id}>
                {content}
              </a>
            );
          })}
          {!search && !finished && (
            <button className="map-action" onClick={proceed}>
              {action}
              <ArrowRight size={16} />
            </button>
          )}
        </article>
      </dialog>
    </main>
  );
}
