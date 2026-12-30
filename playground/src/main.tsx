import { useState, useEffect, useRef, useCallback, type CSSProperties } from "react";
import { createRoot } from "react-dom/client";
import {
  Maximize,
  Minimize,
  Settings,
  Share2,
  Play,
  ChevronDown,
  ChevronUp,
  BookOpen,
  Lightbulb,
  MemoryStick,
  Terminal,
  ArrowRight,
  Check,
  AlertCircle,
  FilePlus2,
  History,
  CircleX,
  Square,
  Package,
  RotateCcw,
  Download,
  FolderOpen,
} from "lucide-react";
import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import lockup from "./assets/oxidise-lockup.png";
import { CodePane, type EditorActions } from "./editor/CodePane";
import { CodeBlock } from "./components/ui/code-block";
import { AnimatedTabs, TabIndicator } from "./components/ui/animated-tabs";
import { useTranslation } from "./engine/useTranslation";
import type { Position, Side } from "./engine/types";
import { Fleck, type Mode } from "./fleck/Fleck";
import { CopyButton, Steps, Language, Divider } from "./ui/controls";
import { Memory } from "./ui/Memory";
import { Dialog, type Page } from "./ui/Dialog";
import examples from "./verified.json";
import { canRun, useRun } from "./run/useRun";
import { Output } from "./ui/Output";
import { Fix } from "./ui/Fix";
import { download } from "./ui/export";
import "./style.css";
import "./studio.css";

import { Learn } from "./ui/Learn";
import { LearnIndex } from "./ui/LearnIndex";
import { Welcome } from "./ui/Welcome";
import { lessons } from "./ui/topics";
import { readShare, shareUrl } from "./ui/share";
import { AnimatedThemeToggleButton } from "./components/ui/animated-theme-toggle-button";
import "./theme.css";
const panels = {
  Explain: Lightbulb,
  Memory: MemoryStick,
  Output: Terminal,
};
type Panel = keyof typeof panels;
const inspectorTabs = (Object.keys(panels) as Panel[]).map((id) => {
  const Icon = panels[id];
  return { id, label: id, icon: <Icon aria-hidden="true" /> };
});
const initial = { side: "python" as Side, line: 1, column: 1 };
function App() {
  const [draft, setDraft] = useState(
    () => sessionStorage.getItem("draft") ?? "",
  );
  const [route, setRoute] = useState(location.hash);
  const [lessonFocus, setLessonFocus] = useState(false);
  const reading = route === "#/learn" || route.startsWith("#/learn/") || route === "#/library";
  const landing = route === "" || route === "#/";
  const [openingEditor, setOpeningEditor] = useState(false);
  const finishEntrance = useCallback(() => setOpeningEditor(false), []);
  const routeExample = route.startsWith("#/editor/example/") ? route.slice(17)
    : route.startsWith("#/examples/") ? route.slice(11) : undefined;
  const [example, setExample] = useState(
    () =>
      examples.find((e) => e.id === routeExample) ??
      examples.find((e) => e.id === sessionStorage.getItem("lesson")) ??
      examples[0],
  );
  const [learning, learn] = useState(() => !!routeExample && examples.some(e => e.id === routeExample));
  const [lessonText, setLessonText] = useState(
    () => sessionStorage.getItem("lesson:" + example.id) ?? example.source,
  );
  useEffect(() => {
    const follow = () => {
      if (location.hash !== "#/editor") setOpeningEditor(false);
      setRoute(location.hash);
    };
    window.addEventListener("hashchange", follow);
    return () => window.removeEventListener("hashchange", follow);
  }, []);
  useEffect(() => {
    sessionStorage.setItem("editor", learning ? "example" : "draft");
    sessionStorage.setItem("lesson", example.id);
    if (lessonText.length <= 32768)
      sessionStorage.setItem("lesson:" + example.id, lessonText);
  }, [learning, example, lessonText]);
  const source = learning ? lessonText : draft;
  const edit = learning ? setLessonText : setDraft;
  const [lens, setLens] = useState(
    () => localStorage.getItem("lens") !== "off",
  );
  const editor = useRef<EditorActions>(null);
  const [revision, reset] = useState(0);
  useEffect(() => {
    if (!draft || draft.length > 32768) sessionStorage.removeItem("draft");
    else sessionStorage.setItem("draft", draft);
  }, [draft]);
  useEffect(() => {
    localStorage.setItem("lens", lens ? "on" : "off");
  }, [lens]);
  const [panel, setPanel] = useState<Panel>("Explain");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawerToggle = useRef<HTMLButtonElement>(null);
  const [page, show] = useState<Page | null>(null);
  const [side, setSide] = useState<Side>("python");
  const [linked, link] = useState(true);
  const [point, setPoint] = useState({
    ...initial,
    line: learning && example.id === "borrowing" ? 5 : 1,
  });
  const [memStep, step] = useState(0);
  const [memIndex, setMem] = useState(-1);
  const [split, setSplit] = useState(50);
  const [drawer, setDrawer] = useState(25);
  const [size, setSize] = useState(
    +(localStorage.getItem("size") || 13),
  );
  const [mode, setMode] = useState<Mode>(
    (localStorage.getItem("motion") as Mode) || "animated",
  );
  const [showBusyRun, setShowBusyRun] = useState(false);
  const [welcome, greet] = useState(true);
  useEffect(() => {
    localStorage.setItem("size", String(size));
    localStorage.setItem("motion", mode);
  }, [size, mode]);
  useEffect(() => {
    const t = setTimeout(() => greet(false), 1400);
    return () => clearTimeout(t);
  }, []);
  const { pending, busy, data, rust, error } = useTranslation(source, revision);
  const diagnostic = data?.diagnostics[0];
  const failed = !!(diagnostic || error);
  const empty = !source.trim();
  const valid = !!data && !failed && !empty;
  const run = useRun(source, rust);
  const running = !!run.state?.phase;
  useEffect(() => {
    setShowBusyRun(false);
    if (!running) return;
    const timer = window.setTimeout(() => setShowBusyRun(true), 250);
    return () => clearTimeout(timer);
  }, [running]);
  const issue = diagnostic || error;
  function revealError() {
    setPanel("Explain");
    setDrawerOpen(true);
    setSide("python");
    if (diagnostic) editor.current?.goTo(diagnostic.span.start);
  }
  function applyFix() {
    setSide("python");
    setPanel("Explain");
    setDrawerOpen(true);
    editor.current?.fix();
  }
  const verified = valid && examples.some((example) =>
    example.source === source && example.rust === rust &&
    example.pythonOutput === example.rustOutput
  );
  const maps = data?.mappings || [];
  const events = data?.memory || [];
  const event = events[memIndex];
  const lineMatches = maps
    .map((m, i) => ({ i, span: m[point.side] }))
    .filter(
      ({ span: s }) => point.line >= s.start.line && point.line <= s.end.line,
    );
  const selected = (
    lineMatches.find(
      ({ span: s }) =>
        (point.line !== s.start.line || point.column >= s.start.column) &&
        (point.line !== s.end.line || point.column <= s.end.column),
    ) || lineMatches[0]
  )?.i;
  const index = panel === "Memory" && event ? event.steps[memStep] : selected;
  const current = maps[index ?? -1];
  const position = (i: number) => {
    if (maps[i]) setPoint({ side: "python", ...maps[i].python.start });
  };
  function memoryAt(next: Side, line: number) {
    for (let i = 0; i < events.length; i++) {
      const n = events[i].steps.findIndex((index) => {
        const span = maps[index]?.[next];
        return span && line >= span.start.line && line <= span.end.line;
      });
      if (n >= 0) return { event: i, step: n };
    }
    return undefined;
  }
  function memoryStep(n: number) {
    if (!event) return;
    step(n);
    position(event.steps[n]);
  }
  function select(next: Side, p: Position) {
    setPoint({ side: next, ...p });
    if (panel === "Memory") {
      const hit = memoryAt(next, p.line);
      setMem(hit?.event ?? -1);
      step(hit?.step ?? 0);
    }
  }
  useEffect(() => {
    if (panel !== "Memory") return;
    const hit = memoryAt(point.side, point.line);
    setMem(hit?.event ?? -1);
    step(hit?.step ?? 0);
  }, [data]);
  function switchFile(isLesson: boolean, line = 1) {
    learn(isLesson);
    reset((n) => n + 1);
    run.stop();
    setPoint({ ...initial, line });
    setSide("python");
    setMem(0);
    step(0);
    setPanel("Explain");
    setDrawerOpen(false);
  }
  function load(id: string, restore = false) {
    const value = examples.find((e) => e.id === id)!;
    setExample(value);
    setLessonText(
      restore
        ? (sessionStorage.getItem("lesson:" + id) ?? value.source)
        : value.source,
    );
    switchFile(
      true,
      id === "move" ? 2 : id === "mutable" ? 6 : id === "borrowing" ? 5 : 1,
    );
  }
  useEffect(() => {
    if (!routeExample) return;
    if (!examples.some(e => e.id === routeExample)) {
      location.hash = "/library";
      return;
    }
    if (route.startsWith("#/examples/")) {
      location.hash = "/editor/example/" + routeExample;
      return;
    }
    load(routeExample, true);
  }, [route]);
  function openWorkspace() {
    switchFile(false);
    location.hash = "/editor";
  }
  function goLearn() {
    location.hash = "/learn";
  }
  function back() {
    location.hash = "/editor";
  }
  function openLesson(id: string) {
    if (id !== example.id || lessonText !== example.source) {
      if (
        id === example.id &&
        lessonText !== example.source &&
        !window.confirm("Reset your edits to this lesson?")
      )
        return;
      load(id, id !== example.id);
    } else switchFile(true, id === "borrowing" ? 5 : 1);
    back();
  }
  function replaceDraft(text: string) {
    if (
      draft &&
      draft !== text &&
      !window.confirm("Replace your current Python draft?")
    )
      return;
    setDraft(text);
    switchFile(false);
  }
  function open(p: Panel) {
    setDrawerOpen(true);
    if (panel === p && drawerOpen) return;
    if (p === "Memory") {
      const hit = memoryAt(point.side, point.line);
      setMem(hit?.event ?? -1);
      step(0);
      if (hit) position(events[hit.event].steps[0]);
    } else if (panel === "Memory" && current) position(index!);
    setPanel(p);
  }

  function execute() {
    if (!canRun) {
      open("Output");
      return;
    }
    if (running) {
      run.stop();
      return;
    }
    if (!valid) {
      revealError();
      return;
    }
    open("Output");
    void run.start();
  }
  const incoming = readShare(route);
  function openShared() {
    if (incoming === undefined) return;
    replaceDraft(incoming);
    location.hash = "/editor";
  }
  const clip =
    running && showBusyRun
      ? run.state?.phase === "Waiting for Rust…"
        ? "compiling"
        : "running-code"
      : failed
        ? diagnostic?.kind === "syntax"
          ? "syntax-error"
          : diagnostic?.kind === "ownership"
            ? "borrow-checker-error"
            : "confused"
        : busy
          ? "transpiling"
          : pending
            ? "typing"
          : panel === "Memory"
              ? "inspecting-memory"
              : welcome
                ? "greeting"
                : panel === "Output" && run.state
                  ? run.state.error || run.state.rust?.exit || run.state.python?.exit
                    ? "compilation-error"
                    : run.state.rust && run.state.python
                      ? run.state.rust.stdout === run.state.python.stdout
                        ? "success"
                        : "bug-hunting"
                      : "idle"
                  : current?.event || "idle";
  const vars = {
    "--split": split + "%",
    "--drawer": drawer + "dvh",
  } as CSSProperties;
  return (
    <div
      className="app"
      style={vars}
      onKeyDownCapture={(e) => {
        if (page || reading || landing) return;
        if ((e.ctrlKey || e.metaKey) && e.key === "." && diagnostic?.hint) {
          e.preventDefault();
          e.stopPropagation();
          applyFix();
        }
        if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
          e.preventDefault();
          execute();
        }
      }}
    >
      <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
        <filter id="wordmark-ink" colorInterpolationFilters="sRGB">
          <feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 8 0 0 -6.25" result="letters" />
          <feFlood floodColor="#172f49" />
          <feComposite in2="letters" operator="in" />
          <feComposite in2="SourceGraphic" operator="atop" />
        </filter>
      </svg>
      {landing && <AnimatedThemeToggleButton still={mode === "static"} />}
      {!landing && <header>
        <a className="brand" href="#/">
          <img src={lockup} width={1094} height={291} alt="Oxidise" />
        </a>
        <nav className="sliding-buttons" data-variant="underline">
          <button
            className={!reading && !landing ? "active" : ""}
            aria-current={!reading ? "page" : undefined}
            onClick={() => {
              if (landing) openWorkspace();
              else if (reading) back();
              else if (learning) openWorkspace();
            }}
          >
            Playground
            {!reading && <TabIndicator group="workspace" />}
          </button>
          <button className={reading ? "active" : ""} aria-current={reading ? "page" : undefined} onClick={goLearn}>
            Learn Rust
            {reading && <TabIndicator group="workspace" />}
          </button>
        </nav>
        <div className="actions">
          {route.startsWith("#/learn/") && (
            <button
              className="lesson-toggle"
              aria-label={lessonFocus ? "Expand sidebar" : "Collapse sidebar"}
              title={lessonFocus ? "Exit focus mode" : "Focus mode"}
              onClick={() => setLessonFocus(!lessonFocus)}
            >
              {lessonFocus ? <Minimize /> : <Maximize />}
            </button>
          )}
          {!reading && valid && rust && (
            <button
              className="mobile"
              aria-label="Download options"
              aria-haspopup="dialog"
              onClick={() => show("Downloads")}
            >
              <Download />
            </button>
          )}
          <AnimatedThemeToggleButton still={mode === "static"} />
          {!reading && !landing && (
            <button
              className="share"
              title="Share"
              aria-label="Share"
              aria-haspopup="dialog"
              onClick={() => show("Share")}
            >
              <Share2 />
            </button>
          )}
          <button
            aria-label="Settings"
            aria-haspopup="dialog"
            className="settings"
            title="Settings"
            onClick={() => show("Settings")}
          >
            <Settings />
          </button>
        </div>
      </header>}
      {(landing || openingEditor) && (
        <Welcome
          motion={mode}
          exiting={openingEditor && !landing}
          onExit={finishEntrance}
          start={() => {
            setOpeningEditor(mode !== "static" && !matchMedia("(prefers-reduced-motion: reduce)").matches);
            openWorkspace();
          }}
        />
      )}
      {(route === "#/learn" || route === "#/library") && <LearnIndex key={route} initialLibrary={route === "#/library"} motion={mode} />}
      {reading && route.startsWith("#/learn/") && (
        <Learn
          id={route.slice(8)}
          open={openLesson}
          key={route}
          focus={lessonFocus}
          setFocus={setLessonFocus}
          motion={mode}
        />
      )}
      {route.startsWith("#/share/") && (
        <aside className="share-notice" role="status">
          {incoming === undefined ? "This shared link is invalid or too large." : "A shared Python program is ready to open."}
          {incoming !== undefined && <button onClick={openShared}>Open shared program</button>}
          <button onClick={() => { location.hash = "/editor"; }}>Dismiss</button>
        </aside>
      )}
      <div className="workspace" hidden={reading || landing}>
        <div className={"toolbar" + (learning ? " lesson-toolbar" : "")}>
          {learning ? (
            <>
              <span className="lesson-name">
                <BookOpen />
                <span>{lessons[example.id] ? "Lesson · " + lessons[example.id] : "Example · " + example.id}</span>
              </span>
              <button
                className="draft-switch"
                aria-label="Open my draft"
                title="Open my draft"
                onClick={openWorkspace}
              >
                <FilePlus2 />
                <span>My workspace</span>
              </button>
              {source !== example.source && (
                <button
                  aria-label="Reset example"
                  onClick={() => load(example.id)}
                >
                  <RotateCcw />
                </button>
              )}
              {lessons[example.id] && <a className="related-topic" aria-label="Related topics" title="Related topics" href={"#/learn/" + example.id}>
                <BookOpen /> <span>Related topics</span>
              </a>}
            </>
          ) : (
            <>
              <button
                className="outline new-file"
                aria-label="New"
                title="New"
                onClick={() => replaceDraft("")}
              >
                <FilePlus2 />
                <span>New</span>
              </button>
              <input
                type="file"
                hidden
                id="load-file"
                accept=".py,.txt"
                onChange={async (e) => {
                  const file = e.currentTarget.files?.[0];
                  e.currentTarget.value = "";
                  if (!file) return;
                  if (file.size > 32768) {
                    window.alert("Choose a Python file up to 32 KiB.");
                    return;
                  }
                  const text = await file.text();
                  replaceDraft(text.replace(/\r\n?/g, "\n"));
                }}
              />
              <button
                className="outline open-file"
                aria-label="Open .py"
                title="Open .py"
                onClick={() => document.getElementById("load-file")?.click()}
              >
                <FolderOpen />
                <span>Open .py</span>
              </button>
            </>
          )}
          <div role="status" className={"live " + (pending ? "pending" : "")}>
            <i />
            {pending ? "Translating…" : "Live translation"}
          </div>
          <div className="editor-tools">
            <button
              className="toggle lens"
              role="switch"
              aria-checked={lens}
              onClick={() => setLens(!lens)}
            >
              Error Lens
              <i />
            </button>
            <button
              className="toggle"
              role="switch"
              aria-checked={linked}
              onClick={() => link(!linked)}
            >
              Link lines
              <i />
            </button>
            <button
              className="run"
              aria-label={running ? "Stop" : canRun ? "Run" : "Run options"}
              aria-keyshortcuts="Control+Enter Meta+Enter"
              title={running ? "Stop" : canRun ? "Run (Ctrl+Enter)" : "See execution options for this preview"}
              disabled={canRun && !running && (empty || pending)}
              onClick={execute}
            >
              {running ? <Square fill="currentColor" /> : <Play fill="currentColor" />}
            </button>
          </div>
        </div>
        <main>
          <section className={"editors showing-" + side}>
            <div className="mobile file-tabs">
              {(["python", "rust"] as Side[]).map((s) => (
                <button
                  key={s}
                  className={side === s ? "active" : ""}
                  onClick={() => setSide(s)}
                >
                  <Language side={s} />
                  {s === "python" ? "main.py" : "main.rs"}
                </button>
              ))}
              {side === "python" && <CopyButton text={source} ariaLabel="Copy Python" />}
              {side === "rust" && (
                <>
                  {failed && rust && <em>Last valid Rust</em>}
                  <CopyButton text={rust} disabled={!valid} />
                </>
              )}
            </div>
            {(["python", "rust"] as Side[]).map((s) => (
              <CodeBlock
                key={s}
                side={s}
                source={s === "python" ? source : rust}
                actions={s === "python" ? (
                  <CopyButton text={source} ariaLabel="Copy Python" />
                ) : (
                  <div className="exports">
                    {!valid && rust && (
                      <em>
                        <History />
                        Last valid Rust
                      </em>
                    )}
                    <button
                      title="Download Cargo project"
                      aria-label="Download Cargo project"
                      disabled={!valid}
                      onClick={() => download(rust, true)}
                    >
                      <Package />
                    </button>
                    <button
                      title="Save main.rs"
                      aria-label="Download Rust"
                      disabled={!valid}
                      onClick={() => download(rust)}
                    >
                      <Download />
                    </button>
                    <CopyButton text={rust} disabled={!valid} />
                  </div>
                )}
              >
                <div className="surface">
                  <CodePane
                    side={s}
                    text={s === "python" ? source : rust}
                    fontSize={size}
                    onSelect={select}
                    onChange={s === "python" ? edit : undefined}
                    diagnostic={s === "python" ? diagnostic : undefined}
                    lens={lens}
                    actions={s === "python" ? editor : undefined}
                    revealError={diagnostic?.hint ? applyFix : revealError}
                    active={
                      linked || point.side === s ? current?.[s] : undefined
                    }
                  />
                  {empty && (
                    <span
                      className="placeholder"
                      style={{ fontSize: size, lineHeight: size + 11 + "px" }}
                    >
                      {s === "python"
                        ? "Write Python here…"
                        : "Generated Rust appears here"}
                    </span>
                  )}
                </div>
              </CodeBlock>
            ))}
            <Divider vertical value={split} set={setSplit} min={23} max={77} />
          </section>
          {drawerOpen && (
            <Divider
              vertical={false}
              value={drawer}
              set={setDrawer}
              min={14}
              max={70}
            />
          )}
          <section
            className="drawer"
            data-open={drawerOpen}
            aria-label="Playground drawer"
            onKeyDown={(e) => {
              if (e.key === "Escape" && drawerOpen) {
                e.stopPropagation();
                setDrawerOpen(false);
                drawerToggle.current?.focus();
              }
            }}
          >
            <div className="tabbar">
              <AnimatedTabs
                id="inspector"
                label="Playground inspector"
                controls="drawer-content"
                tabs={inspectorTabs}
                activeTab={panel}
                onChange={open}
                showIndicator={drawerOpen}
                variant="pill"
              />
              {issue && (
                <button className="error-count" onClick={revealError}>
                  <CircleX />1 error
                </button>
              )}
              <button
                className="drawer-toggle"
                ref={drawerToggle}
                aria-label={drawerOpen ? "Close bottom drawer" : "Open bottom drawer"}
                aria-expanded={drawerOpen}
                aria-controls="drawer-content"
                onClick={() => drawerOpen ? setDrawerOpen(false) : open(panel)}
              >
                {drawerOpen ? <ChevronDown /> : <ChevronUp />}
              </button>
            </div>
            <div
              className="content"
              id="drawer-content"
              role="tabpanel"
              aria-labelledby={`inspector-tab-${panel}`}
              inert={!drawerOpen}
            >
              {panel === "Explain" ? (
                <div className="lesson-body">
                  <Fleck motion={mode} clip={clip} />
                  <div className="explanation" aria-live="polite">
                    {diagnostic ? (
                      <div className="location-error">
                        Python · Line {diagnostic.span.start.line}, column{" "}
                        {diagnostic.span.start.column} · {diagnostic.code}
                      </div>
                    ) : (
                      maps.length > 0 && (
                        <div className="lesson-meta">
                          {current && (
                            <div className="locations">
                              <span>Python {current.python.start.line}</span>
                              <ArrowRight />
                              <span>Rust {current.rust.start.line}</span>
                            </div>
                          )}
                          <Steps
                            index={index ?? -1}
                            total={maps.length}
                            onChange={position}
                          />
                        </div>
                      )
                    )}
                    <h3>
                      {diagnostic?.hint?.title ||
                        (failed
                          ? diagnostic?.kind === "unsupported"
                            ? "Unsupported Python"
                            : "Check your Python"
                          : empty
                            ? "Start with Python"
                            : current?.title || "Select a line")}
                    </h3>
                    <p role={failed ? "alert" : undefined}>
                      {diagnostic?.message ||
                        error ||
                        (empty
                          ? "Type or open a Python file. Select a line to see how it translates to Rust."
                          : current?.explanation ||
                            "Choose a statement in either editor to see its Rust equivalent.")}
                    </p>
                    {diagnostic &&
                      !diagnostic.hint &&
                      ["OX300", "OX201", "OX200"].includes(
                        diagnostic.code,
                      ) && (
                        <a
                          className="diagnostic-help"
                          href={
                            "#/learn/" +
                            (diagnostic.kind === "ownership"
                              ? "aliases"
                              : diagnostic.code === "OX201"
                                ? "shadow"
                                : "numbers")
                          }
                        >
                          Review a related lesson <ArrowRight />
                        </a>
                      )}
                    {diagnostic?.hint && (
                      <Fix
                        source={source}
                        hint={diagnostic.hint}
                        apply={applyFix}
                      />
                    )}
                  </div>
                </div>
              ) : panel === "Output" ? (
                <div className="detail">
                  <Fleck motion={mode} clip={clip} />
                  <Output
                    state={run.state}
                    valid={valid}
                    prediction={data?.prediction}
                    verified={verified}
                    submitInput={run.submitInput}
                  />
                </div>
              ) : (
                <div className="detail">
                  <Fleck
                    motion={mode}
                    clip={event ? clip : "idle"}
                    rest={event ? "inspecting-memory" : "idle"}
                  />
                  <div className="walk">
                    <Memory
                      event={event}
                      step={memStep}
                      controls={
                        <div className="lesson-meta">
                          {events.length > 1 && (
                            <select
                              aria-label="Memory event"
                              value={memIndex}
                              onChange={(e) => {
                                setMem(+e.target.value);
                                step(0);
                              }}
                            >
                              {events.map((m, i) => (
                                <option key={i} value={i}>
                                  {m.owner} → {m.result}
                                </option>
                              ))}
                            </select>
                          )}
                          <Steps index={memStep} total={3} onChange={memoryStep} />
                        </div>
                      }
                    />
                  </div>
                </div>
              )}
            </div>
          </section>
        </main>
        <footer>
          <span>
            {failed ? <AlertCircle /> : <Check />}
            {failed
              ? "Needs attention"
              : pending
                ? "Updating"
                : empty
                  ? "Ready"
                  : "Translated locally"}
          </span>
          <span>Spaces: 4</span>
          <span>
            Ln {point.line}, Col {point.column}
          </span>
          <span>UTF-8</span>
        </footer>
      </div>
      {page && (
        <Dialog
          page={page}
          show={show}
          size={size}
          setSize={setSize}
          mode={mode}
          setMode={setMode}
          rust={valid && !reading ? rust : ""}
          shareLink={shareUrl(source)}
        />
      )}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
