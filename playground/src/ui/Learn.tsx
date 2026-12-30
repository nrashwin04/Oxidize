import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Search,
  FlaskConical,
} from "lucide-react";
import { Fleck, type Mode } from "../fleck/Fleck";
import { useTranslation } from "../engine/useTranslation";
import type { Mapping, Side } from "../engine/types";
import { Memory } from "./Memory";
import { monaco } from "../editor/setup";
import { CopyButton, Language, Steps } from "./controls";
import {
  appendix,
  bookTopics as topics,
  resolveSection,
  chapters,
} from "./chapters";
import {
  readCompletedTopics,
  saveTopicCompletion,
  remember,
} from "./topicProgress";
import "./learn.css";

export function covers(m: Mapping, side: Side, line: number) {
  const span = m[side];
  return span.start.line <= line && span.end.line >= line;
}

export function codeLines(text: string, language: Side) {
  const source = text.trimEnd();
  const lines = source.split("\n");
  return monaco.editor.tokenize(source, language).map((tokens, i) =>
    tokens.map((token, j) => (
      <span key={token.offset} className={"book-" + token.type.split(".")[0]}>
        {lines[i].slice(token.offset, tokens[j + 1]?.offset)}
      </span>
    )),
  );
}

function Code({
  language,
  text,
  mappings,
  current,
  move,
  select,
}: {
  language: Side;
  text: string;
  mappings: Mapping[];
  current: number;
  move: (index: number) => void;
  select: (side: Side, line: number) => void;
}) {
  const code = useMemo(() => codeLines(text, language), [text, language]);
  const mapping = mappings[current];
  const pre = useRef<HTMLPreElement>(null);
  useEffect(() => {
    const pane = pre.current;
    const row = pane?.querySelector('[aria-current="true"]');
    if (!pane || !row) return;
    const bounds = pane.getBoundingClientRect();
    const line = row.getBoundingClientRect();
    if (line.top < bounds.top || line.bottom > bounds.bottom) {
      pane.scrollTop += line.top - bounds.top - (bounds.height - line.height) / 2;
    }
  }, [mapping]);
  const name = language === "python" ? "main.py" : "main.rs";
  return (
    <section className="book-code" data-language={language}>
      <div className="lesson-file">
        <span>
          <Language side={language} />
          {name}
        </span>
        {mappings.length > 1 && <div className="lesson-moves">
          <button aria-label={`Previous linked statement in ${name}`} disabled={current <= 0}
            onClick={() => move(current - 1)}><ChevronLeft aria-hidden="true" /></button>
          <button aria-label={`Next linked statement in ${name}`} disabled={current >= mappings.length - 1}
            onClick={() => move(current + 1)}><ChevronRight aria-hidden="true" /></button>
        </div>}
        <CopyButton text={text} label="" ariaLabel={"Copy " + name} />
      </div>
      <pre ref={pre}>
        <code>
          {code.map((tokens, i) => (
            <button
              key={i}
              type="button"
              className="book-line"
              data-line={i + 1}
              aria-current={
                mapping && covers(mapping, language, i + 1) ? "true" : undefined
              }
              disabled={!tokens.length}
              onClick={() => select(language, i + 1)}
            >
              {tokens}
            </button>
          ))}
        </code>
      </pre>
    </section>
  );
}

function Practice({
  item,
}: {
  item: (typeof topics)[number]["practice"][number];
}) {
  const [choice, choose] = useState<number>();
  return (
    <section className="book-task">
      <h3>{item.title}</h3>
      <p>{item.body}</p>
      <pre>
        <code>{item.code}</code>
      </pre>
      <p>{item.question}</p>
      {item.choices.map((text, i) => (
        <button
          key={text}
          className="outline"
          aria-pressed={i === choice}
          onClick={() => choose(i)}
        >
          {text}
        </button>
      ))}
      {choice !== undefined && (
        <p role="status">
          {choice === item.answer
            ? "Correct."
            : "Try again. Check the example above."}
        </p>
      )}
    </section>
  );
}
const panels = ["Explain", "Memory", "Recorded output"] as const;
export function Learn({
  id: routeId,
  open,
  focus,
  setFocus,
  motion,
}: {
  id: string;
  open: (id: string) => void;
  focus?: boolean;
  setFocus?: (v: boolean) => void;
  motion: Mode;
}) {
  const [query, search] = useState("");

  const [done, mark] = useState(() => readCompletedTopics());
  const found = resolveSection(routeId);
  const lesson = found ?? topics[0];
  const chapter = chapters[lesson.chapterNumber - 1];
  const example = lesson.pairs.find((p) => p.id === routeId) ?? lesson.pairs[0];
  const id = example?.id ?? lesson.id;
  const selected = {
    ...lesson,
    detail: example?.detail ?? lesson.why,
    task: example?.task ?? lesson.task,
    answer: example?.answer ?? lesson.answer,
  };
  const next = chapter.lessons.find(
    (l) => l.id !== lesson.id && !done.includes(l.id),
  );
  useEffect(() => {
    if (found) remember(lesson.chapterNumber);
  }, [found, lesson]);
  const filtered = topics.filter((t) =>
    [t.group, t.number, t.title, t.why, ...t.pairs.map((p) => p.title)]
      .join(" ")
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  const sections = [
    ["overview", "Overview"],
    ...(example
      ? [
          ["examples", "Code comparison"],
          ["changes", "What changes in Rust"],
        ]
      : []),
    ["practice", "Try it"],
  ];
  const article = useRef<HTMLElement>(null);
  const manualChoice = useRef<HTMLElement | null>(null);
  useEffect(() => {
    article.current?.scrollTo(0, 0);
    article.current?.focus({ preventScroll: true });
  }, [id]);
  const completed = done.includes(selected.id);
  function toggle() {
    manualChoice.current = article.current;
    mark(saveTopicCompletion(selected.id, !completed));
  }
  useEffect(() => {
    const lesson = article.current;
    if (
      !example ||
      !lesson ||
      !found ||
      completed ||
      manualChoice.current === lesson
    )
      return;

    let viewed: [number, number][] = [];
    let finishTimer: ReturnType<typeof setTimeout> | undefined;
    const atEnd = () =>
      lesson.scrollHeight - lesson.scrollTop - lesson.clientHeight <= 20;
    const checkReading = () => {
      clearTimeout(finishTimer);
      if (document.visibilityState !== "visible") return;

      // Merge the portions of the lesson that have actually been in view.
      // Jumping to the footer leaves a gap until the skipped portion is visited.
      let start = Math.max(0, lesson.scrollTop);
      let end = start + lesson.clientHeight;
      viewed = viewed.filter((range) => {
        if (range[1] + 12 < start || end + 12 < range[0]) return true;
        start = Math.min(start, range[0]);
        end = Math.max(end, range[1]);
        return false;
      });
      viewed.push([start, end]);

      if (
        !atEnd() ||
        !viewed.some(
          ([from, to]) => from <= 12 && to >= lesson.scrollHeight - 20,
        )
      )
        return;
      const shortLesson = lesson.scrollHeight - lesson.clientHeight <= 20;
      finishTimer = setTimeout(
        () => {
          if (
            document.visibilityState === "visible" &&
            atEnd() &&
            manualChoice.current !== lesson
          ) {
            mark(saveTopicCompletion(selected.id, true));
          }
        },
        shortLesson ? 6000 : 1000,
      );
    };

    lesson.addEventListener("scroll", checkReading, { passive: true });
    document.addEventListener("visibilitychange", checkReading);
    const size = new ResizeObserver(checkReading);
    size.observe(lesson);
    if (lesson.firstElementChild) size.observe(lesson.firstElementChild);
    checkReading();
    return () => {
      clearTimeout(finishTimer);
      lesson.removeEventListener("scroll", checkReading);
      document.removeEventListener("visibilitychange", checkReading);
      size.disconnect();
    };
  }, [completed, done, found, selected.id]);
  const pair = example?.example;
  const { data, pending } = useTranslation(pair?.source ?? "", 0);
  const mappings = data && pair && data.rust === pair.rust ? data.mappings : [];
  const [line, setLine] = useState<number>();
  const [panel, setPanel] = useState<(typeof panels)[number]>("Explain");
  const [step, setStep] = useState(0);
  const [eventIndex, setEventIndex] = useState(0);
  const event = data?.memory[eventIndex];
  const current =
    panel === "Memory" && event
      ? event.steps[step]
      : (line ??
        (id === "borrowing"
          ? mappings.findIndex((m) => m.python.start.line === 5)
          : 0));
  const mapping = mappings[current];
  function select(side: Side, n: number) {
    const hit = mappings.findIndex((m) => covers(m, side, n));
    if (hit < 0) return;
    move(hit);
  }
  function move(hit: number) {
    setLine(hit);
    if (panel === "Memory") {
      const index = data?.memory.findIndex((e) => e.steps.includes(hit)) ?? -1;
      if (index >= 0) {
        setEventIndex(index);
        setStep(data!.memory[index].steps.indexOf(hit));
        return;
      }
    }
    setPanel("Explain");
  }
  const [active, setActive] = useState("examples");
  const searchInput = useRef<HTMLInputElement>(null);
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (
        (e.ctrlKey || e.metaKey) &&
        e.key.toLowerCase() === "k" &&
        window.innerWidth > 760
      ) {
        e.preventDefault();
        setFocus?.(false);
        requestAnimationFrame(() => searchInput.current?.focus());
      }
      if (e.key === "Escape") setFocus?.(false);
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, [setFocus]);
  const jumpPosition = useRef<number | undefined>(undefined);
  function jump(key: string) {
    const el = article.current?.querySelector('[data-section="' + key + '"]');
    if (!el) return;
    el.scrollIntoView({ block: "start" });
    jumpPosition.current = article.current?.scrollTop;
    setActive(key);
  }
  function trackSection() {
    const el = article.current;
    if (!el) return;
    if (el.scrollTop === jumpPosition.current) return;
    jumpPosition.current = undefined;
    const top = el.getBoundingClientRect().top;
    const visible = Array.from(
      el.querySelectorAll<HTMLElement>("[data-section]"),
    ).filter(
      (item) => item.getBoundingClientRect().top <= top + el.clientHeight * 0.3,
    );
    setActive(
      el.scrollTop + el.clientHeight >= el.scrollHeight - 2
        ? "practice"
        : (visible.at(-1)?.dataset.section ?? "overview"),
    );
  }
  if (!found)
    return (
      <main className="example-detail">
        <h1>Topic not found</h1>
        <a href="#/learn">Back to topics</a>
      </main>
    );
  const reference = (
    <a
      className="lesson-reference"
      href={"https://doc.rust-lang.org/book/" + lesson.id + ".html"}
      target="_blank"
      rel="noreferrer"
    >
      <BookOpen />
      The Rust Book <ExternalLink />
    </a>
  );
  return (
    <div className={"book" + (focus ? " lesson-focus" : "")}>
      <aside>
        <label>
          <Search />
          <input
            ref={searchInput}
            type="search"
            placeholder="Search topics..."
            aria-label="Search topics"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
          <kbd>Ctrl K</kbd>
        </label>
        <div className="lesson-progress">
          {done.length} of {topics.length} lessons
          <progress max={topics.length} value={done.length} />
        </div>
        <select
          aria-label="Choose topic"
          value={selected.id}
          onChange={(e) => (location.hash = "/learn/" + e.target.value)}
        >
          {topics.map((t) => (
            <option key={t.id} value={t.id}>
              {t.number} {t.title}
            </option>
          ))}
        </select>
        <div className="book-index">
          {!filtered.length && <p role="status">No topics found.</p>}
          {[...new Set(filtered.map((t) => t.group))].map((group) => (
            <details
              key={group + Boolean(query)}
              open={!!query || group === selected.group}
            >
              <summary>
                <ChevronRight />
                {group}
              </summary>
              {filtered
                .filter((t) => t.group === group)
                .map((t) => (
                  <a
                    key={t.id}
                    href={"#/learn/" + t.id}
                    aria-current={t === lesson ? "page" : undefined}
                  >
                    {t.number} {t.title}
                    {done.includes(t.id) && <Check aria-label="Completed" />}
                  </a>
                ))}
            </details>
          ))}
        </div>
      </aside>
      <article ref={article} tabIndex={-1} onScroll={trackSection}>
        <div className="book-inner">
          <div className="book-title" data-section="overview">
            <div>
              <a href="#/learn">Learn Rust</a> / {selected.group} /{" "}
              {lesson.number}
            </div>
            <h1>{selected.title}</h1>
            <p>
              {id === "borrowing"
                ? "Let a function read your list while you keep ownership."
                : selected.why}
            </p>
          </div>
          <div className="chapter-reading">
            {reference}
            {lesson.pairs.map((p) => (
              <a
                key={p.id}
                aria-current={p === example ? "page" : undefined}
                href={"#/learn/" + p.id}
              >
                {p.title}
              </a>
            ))}
          </div>
          {lesson.number === "2" && (
            <section className="lesson-changes">
              <h2>Build the game</h2>
              <ol>
                <li>
                  Create a project with <code>cargo new guessing_game</code>.
                  Start with a fixed secret so you can test each branch.
                </li>
                <li>
                  Read a guess, trim the newline and parse it as a number.
                  Ignore invalid guesses.
                </li>
                <li>
                  Give a hint for a low or high guess. Stop on a match. Then
                  follow the book to randomize the secret.
                </li>
              </ol>
              <pre>{`fn main() {
    let secret = 42_u32;
    loop {
        let mut line = String::new();
        match std::io::stdin().read_line(&mut line) {
            Ok(0) | Err(_) => break,
            Ok(_) => {}
        }
        let Ok(guess) = line.trim().parse::<u32>() else {
            println!("Enter a number");
            continue;
        };
        match guess.cmp(&secret) {
            std::cmp::Ordering::Less => println!("Too low"),
            std::cmp::Ordering::Greater => println!("Too high"),
            std::cmp::Ordering::Equal => {
                println!("You win!");
                break;
            }
        }
    }
}`}</pre>
            </section>
          )}
          {(lesson.number === "1.1" || lesson.number === "1.3") && (
            <details className="setup">
              <summary>Install Rust and create a project</summary>
              <p>
                Install{" "}
                <a href="https://rustup.rs/" target="_blank" rel="noreferrer">
                  rustup
                </a>
                . On Windows, follow the prompt for Visual Studio C++ Build
                Tools and the Windows SDK. On macOS, install the command line
                tools with xcode-select --install. On Linux, install a C
                compiler and linker using your package manager.
              </p>
              <p>
                Reopen your terminal. If rustc is missing, check that Cargo’s
                bin folder is on PATH. Use VS Code with rust-analyzer or{" "}
                <a
                  href="https://www.jetbrains.com/help/rust/register.html"
                  target="_blank"
                  rel="noreferrer"
                >
                  RustRover
                </a>{" "}
                with a non-commercial license for personal learning or a
                commercial license for paid work.
              </p>
              <pre>
                {
                  "rustc --version\ncargo --version\nrustup update\ncargo new hello_rust\ncd hello_rust\ncargo run"
                }
              </pre>
              <p>
                Edit src/main.rs to change the greeting. Cargo.toml holds
                project metadata and dependencies. Use cargo check for type
                errors, cargo build for an executable, cargo test for tests,
                cargo fmt for formatting and cargo clippy for suggestions.
              </p>
            </details>
          )}

          {pair && (
            <>
              <div className="book-pair" data-section="examples">
                <Code
                  language="python"
                  text={pair.source}
                  mappings={mappings}
                  current={current}
                  move={move}
                  select={select}
                />
                <Code
                  language="rust"
                  text={pair.rust}
                  mappings={mappings}
                  current={current}
                  move={move}
                  select={select}
                />
              </div>
              <div className="lesson-tools">
                {panels.map((name) => (
                  <button
                    key={name}
                    aria-pressed={panel === name}
                    onClick={() => setPanel(name)}
                  >
                    {name}
                  </button>
                ))}
                <button className="run" onClick={() => open(id)}>
                  Open in Playground <ArrowUpRight />
                </button>
              </div>
              <div className="lesson-panel">
                {panel === "Explain" ? (
                  <div className="lesson-explain">
                    <Fleck motion={motion} clip="teaching" rest="teaching" />
                    <div>
                      <strong>Fleck explains</strong>
                      <p>
                        {id === "borrowing" &&
                        mapping?.python.start.line === 5 ? (
                          <>
                            <code>&amp;scores</code> lets <code>total</code>{" "}
                            read the vector without taking ownership. You can
                            still print <code>scores</code> after the call.
                          </>
                        ) : (
                          (mapping?.explanation ?? selected.why)
                        )}
                      </p>
                    </div>
                  </div>
                ) : panel === "Memory" ? (
                  event ? (
                    <Memory
                      event={event}
                      step={step}
                      controls={
                        <>
                          {data && data.memory.length > 1 && (
                            <select
                              aria-label="Memory event"
                              value={eventIndex}
                              onChange={(e) => {
                                setEventIndex(Number(e.target.value));
                                setStep(0);
                              }}
                            >
                              {data.memory.map((m, i) => (
                                <option key={i} value={i}>
                                  {i + 1}. {m.owner}
                                </option>
                              ))}
                            </select>
                          )}
                          <Steps index={step} total={3} onChange={setStep} />
                        </>
                      }
                    />
                  ) : (
                    <p>
                      {pending
                        ? "Loading memory walkthrough…"
                        : "No memory walkthrough is available for this example."}
                    </p>
                  )
                ) : (
                  <pre>
                    {pair.pythonOutput === pair.rustOutput
                      ? pair.pythonOutput
                      : "Python\n" +
                        pair.pythonOutput +
                        "\nRust\n" +
                        pair.rustOutput}
                  </pre>
                )}
              </div>
              <section className="lesson-changes" data-section="changes">
                <h2>What changes in Rust</h2>
                <p>
                  {id === "borrowing" ? (
                    <>
                      A slice <code>&amp;[i64]</code> holds a pointer and a
                      length. It gives <code>total</code> a view of the same
                      data without copying it.
                    </>
                  ) : (
                    selected.detail
                  )}
                </p>
              </section>
            </>
          )}
          {lesson.practice.map((item) => (
            <Practice key={item.id} item={item} />
          ))}
          <section className="book-task" data-section="practice">
            <h2>
              <FlaskConical /> Try it
            </h2>
            <p>
              {id === "borrowing" ? (
                <>
                  Replace <code>20</code> with <code>25</code>. What will the
                  two print statements show?
                </>
              ) : (
                selected.task
              )}
            </p>
            <details>
              <summary>Show answer</summary>
              <p>{selected.answer}</p>
            </details>
          </section>
          <div className="lesson-footer">
            <button
              className="outline"
              aria-pressed={completed}
              onClick={toggle}
            >
              <Check />
              {completed ? "Completed" : "Mark complete"}
            </button>
            {completed && next && (
              <a href={"#/learn/" + next.id}>
                Next · {next.number} {next.title}
                <ChevronRight />
              </a>
            )}
            <a href="#/learn">
              Back to roadmap
              <ChevronRight />
            </a>
          </div>
        </div>
      </article>
      <div className="lesson-toc">
        <strong>On this page</strong>
        {sections.map(([key, title]) => (
          <button
            key={key}
            aria-current={active === key ? "location" : undefined}
            onClick={() => jump(key)}
          >
            {title}
          </button>
        ))}
        <a href={appendix} target="_blank" rel="noreferrer">
          Appendix <ExternalLink />
        </a>
      </div>
    </div>
  );
}
