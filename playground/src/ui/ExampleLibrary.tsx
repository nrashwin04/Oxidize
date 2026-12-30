import { useEffect, useRef, useState, type MouseEvent } from "react";
import { LearnNavigation } from "./LearnNavigation";
import {
  ArrowUpRight, Bookmark, Boxes, Braces, Code2, GitBranch,
  Maximize2, Search, KeyRound, Package, Repeat, X,
} from "lucide-react";
import { Fleck, type Mode } from "../fleck/Fleck";
import { ExampleComparison, useExampleMappings } from "./ExampleComparison";
import type { LearnCard } from "./LearnCard";
import "./example-library.css";

import { TabIndicator } from "../components/ui/animated-tabs";

const bookmarkKey = "oxidise.library.bookmarks";
const levels = ["All levels", "Beginner", "Intermediate", "Advanced"] as const;
const icons: Record<string, typeof Code2> = {
  Basics: Package, Ownership: KeyRound, Collections: Boxes, Functions: Braces, "Control flow": GitBranch,
};

type Bookmarks = { ids: string[]; scope: "browser" | "tab" | "page" };
let temporary: Bookmarks | undefined;

function readBookmarks(): Bookmarks {
  if (temporary) return temporary;
  for (const scope of ["tab", "browser"] as const) {
    try {
      const storage = scope === "tab" ? sessionStorage : localStorage;
      const ids = JSON.parse(storage.getItem(bookmarkKey) ?? "null");
      if (Array.isArray(ids)) return { ids: ids.filter(id => typeof id === "string"), scope };
    } catch {
      continue;
    }
  }
  return { ids: [], scope: "browser" };
}

function storeBookmarks(ids: string[]): Bookmarks {
  const value = JSON.stringify(ids);
  try {
    localStorage.setItem(bookmarkKey, value);
  } catch {
    try {
      sessionStorage.setItem(bookmarkKey, value);
      return temporary = { ids, scope: "tab" };
    } catch {
      return temporary = { ids, scope: "page" };
    }
  }
  temporary = undefined;
  try { sessionStorage.removeItem(bookmarkKey); } catch { /* Tab storage is unavailable. */ }
  return { ids, scope: "browser" };
}

export function ExampleLibrary({ cards, motion }: { cards: LearnCard[]; motion: Mode }) {
  const scroll = useRef<HTMLDivElement>(null);
  const [level, setLevel] = useState<typeof levels[number]>("All levels");
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("");
  const [savedOnly, setSavedOnly] = useState(false);
  const [{ ids: saved, scope }, setSaved] = useState(readBookmarks);
  const notice = scope !== "browser" && <div role="status" className="bookmark-notice">
    {scope === "tab" ? "Bookmark changes last only until you close this tab." :
      "Storage unavailable. Reloading or closing this page will discard bookmark changes."}
  </div>;
  const [detail, setDetail] = useState<LearnCard | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const mappings = useExampleMappings(cards);
  const groups = [...new Set(cards.map(card => card.group))].sort();
  const filter = query.trim().toLowerCase();
  const words = filter.split(/\s+/);
  const visible = cards.filter(card => {
    if (level !== "All levels" && card.level !== level) return false;
    if (savedOnly && !saved.includes(card.id)) return false;
    if (group && group !== card.group) return false;
    const text = [card.title, card.lessonTitle, card.level, card.group, card.id, card.description, card.source, card.rust].join(" ").toLowerCase();
    return words.every(word => text.includes(word));
  });
  const surprise = filter === "fleck" || filter === "import this";

  useEffect(() => {
    if (detail) dialog.current?.showModal();
  }, [detail]);

  useEffect(() => {
    function focusSearch(event: KeyboardEvent) {
      if (event.key !== "/" || event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented) return;
      if (document.querySelector("dialog[open]")) return;
      if (event.target instanceof Element && event.target.closest("input, textarea, select, [contenteditable]")) return;
      event.preventDefault();
      search.current?.focus();
      search.current?.select();
    }
    document.addEventListener("keydown", focusSearch);
    return () => document.removeEventListener("keydown", focusSearch);
  }, []);

  function bookmark(card: LearnCard) {
    const marked = saved.includes(card.id);
    return <button className="example-save" aria-pressed={marked} aria-label={`Bookmark ${card.title}`}
      title={marked ? "Remove bookmark" : "Bookmark example"}
      onClick={() => {
        const next = marked ? saved.filter(id => id !== card.id) : [...saved, card.id];
        setSaved(storeBookmarks(next));
      }}>
      <Bookmark fill={marked ? "currentColor" : "none"} />
    </button>;
  }

  function openEditor(event: MouseEvent<HTMLAnchorElement>) {
    if (motion === "static" || matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !document.startViewTransition || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const hash = event.currentTarget.hash;
    document.startViewTransition(() => new Promise<void>(resolve => {
      if (location.hash === hash) return resolve();
      // Rendering is paused until the transition update resolves. Waiting for a frame here stalls it.
      window.addEventListener("hashchange", () => resolve(), { once: true });
      location.hash = hash;
    }));
  }

  function editorLink(card: LearnCard) {
    return <a href={card.href} onClick={openEditor} aria-label={`Open in editor: ${card.title}`}>
      Open in editor <ArrowUpRight aria-hidden="true" />
    </a>;
  }

  function renderCard(card: LearnCard) {
    const Icon = card.id === "loops" ? Repeat : icons[card.group] ?? Code2;
    return <div className="example-card" data-topic={card.group} data-example={card.id} key={card.id}
      onClick={event => {
        if (!(event.target as Element).closest("button, a")) setDetail(card);
      }}>
      <div className="example-heading">
        <span className="example-icon" aria-hidden="true">{card.id === "arithmetic" ? "ƒ" : <Icon />}</span>
        <div>
          <h2>{card.title}</h2>
          <div className="example-topic">{card.level}<span>·</span>{card.group}</div>
        </div>
        {bookmark(card)}
      </div>
      <ExampleComparison card={card} mappings={mappings?.[card.id]} previewLines={3} />
      <div className="example-actions">
        <button aria-label={`Compare ${card.title}`} onClick={() => setDetail(card)}>
          <Maximize2 aria-hidden="true" /> Compare
        </button>
        {editorLink(card)}
      </div>
    </div>;
  }

  return <section className="example-library" aria-label="Example library" data-motion={motion}>
    <LearnNavigation library onReselect={() => scroll.current?.scrollTo({ top: 0 })}>
      <div className="library-options">
        <span className="example-count" role="status">{visible.length} {visible.length === 1 ? "example" : "examples"}</span>
        <select aria-label="Filter by topic" value={group} onChange={event => setGroup(event.target.value)}>
          <option value="">All topics</option>
          {groups.map(topic => <option key={topic}>{topic}</option>)}
        </select>
        <button className="saved-only" aria-pressed={savedOnly} onClick={() => setSavedOnly(!savedOnly)}>
          <Bookmark aria-hidden="true" fill={savedOnly ? "currentColor" : "none"} /> Saved
        </button>
      </div>
    </LearnNavigation>
    {!detail && notice}
    <div ref={scroll} className="library-scroll">
    <div className="learn-gallery-inner">
    <div className="library-toolbar">
      <label className="example-search">
        <Search aria-hidden="true" />
        <input ref={search} type="search" aria-label="Search examples" aria-keyshortcuts="/" placeholder="Search examples..."
          value={query} onChange={event => setQuery(event.target.value)} />
        <kbd aria-hidden="true">/</kbd>
      </label>
      <div role="group" aria-label="Difficulty" className="example-levels sliding-buttons">
        {levels.map(item => (
          <button key={item} aria-pressed={level === item} onClick={() => setLevel(item)}>
            {item}
            {level === item && <TabIndicator group="difficulty" />}
          </button>
        ))}
      </div>
    </div>
    <div className="library-results">
      {visible.length === 0 ? <div className="library-empty">
        {surprise && <Fleck preview motion={motion} clip={filter === "fleck" ? "easter-egg" : "teaching"} />}
        <h2>{filter === "fleck" ? "You found Fleck!" : filter === "import this" ? "Readability counts." :
          savedOnly && !saved.length ? "No saved examples yet" : "No matching examples"}</h2>
        <button onClick={() => {
          setQuery("");
          setLevel("All levels");
          setSavedOnly(false);
          setGroup("");
          search.current?.focus();
        }}>Show all examples</button>
      </div> : <div className="example-grid">{visible.map(renderCard)}</div>}
    </div>
    </div>
    </div>
    {detail && <dialog ref={dialog} className="example-dialog" aria-labelledby="comparison-title"
      onClose={() => setDetail(null)} onClick={event => {
        if (event.target === dialog.current) dialog.current.close();
      }}>
      <div className="comparison-body">
        <div className="example-heading">
          <h2 id="comparison-title">{detail.title}</h2>
          {bookmark(detail)}
          <button autoFocus aria-label="Close comparison" onClick={() => dialog.current?.close()}><X /></button>
        </div>
        {notice}
        <p>{detail.description}</p>
        <ExampleComparison card={detail} mappings={mappings?.[detail.id]} expanded />
        {!mappings?.[detail.id]?.length && <p role="status">
          {mappings ? "Line links are unavailable for this example." : "Linking statements…"}
        </p>}
        <div className="example-actions">
          <details>
            <summary>Recorded output</summary>
            <pre>{detail.pythonOutput}</pre>
          </details>
          {editorLink(detail)}
        </div>
      </div>
    </dialog>}
  </section>;
}
