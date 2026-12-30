import { BookOpen, FlaskConical, Search } from "lucide-react";
import { useState } from "react";
import { type Mode } from "../fleck/Fleck";
import examples from "../verified.json";
import { ExampleLibrary } from "./ExampleLibrary";
import type { LearnCard } from "./LearnCardSwap";
import { TopicRoadmap } from "./TopicRoadmap";
import { readCompletedTopics } from "./topicProgress";
import { topics } from "./topics";
import "./learn.css";

const recordedExamples: Record<string, { title: string; description: string; group: string }> = {
  arguments: {
    group: "Functions",
    title: "Function arguments and defaults",
    description: "Call the same Python function with positional and keyword arguments, then see how Rust passes every value explicitly.",
  },
  builtins: {
    group: "Collections",
    title: "Python built-ins and Rust iterators",
    description: "Compare sorting, reversing, and truth checks with the methods Rust uses to work through a list.",
  },
  sets: {
    group: "Collections",
    title: "Sets and frozen sets",
    description: "See how Rust represents sets and expresses membership, unions, intersections, and differences.",
  },
  match: {
    group: "Control flow",
    title: "Pattern matching",
    description: "Compare Python’s match statement with Rust match arms that handle alternatives, guards, and the default case.",
  },
};

const introductory = [
  { id: "shadow", title: "Variables and types" },
  { id: "loops", title: "For loops" },
  { id: "arithmetic", title: "Functions" },
];

function levelFor(id: string): LearnCard["level"] {
  if (["hello", "shadow", "numbers", "division", "arithmetic", "conditions", "loops"].includes(id)) return "Beginner";
  if (["recursion", "aliases", "mutable", "collections", "details", "match"].includes(id)) return "Advanced";
  return "Intermediate";
}

const cards = examples.map(example => {
  const topic = topics.find(topic => topic.id === example.id);
  const notes = recordedExamples[example.id];
  const intro = introductory.find(item => item.id === example.id);
  return {
    ...example,
    title: intro?.title ?? topic?.title ?? notes?.title ?? example.id,
    lessonTitle: topic?.title,
    level: levelFor(example.id),
    description: topic?.why ?? notes?.description,
    group: topic?.group === "First steps" ? "Basics" : topic?.group ?? notes?.group ?? "Other",
    href: `#/editor/example/${example.id}`,
  };
}).sort((a, b) => introRank(a.id) - introRank(b.id));

function introRank(id: string) {
  const index = introductory.findIndex(item => item.id === id);
  return index === -1 ? introductory.length : index;
}

export function LearnIndex({ motion, onCompact, initialLibrary: library = false }: {
  motion: Mode;
  onCompact: (compact: boolean) => void;
  initialLibrary?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [completed] = useState(() => readCompletedTopics());
  const filter = query.trim().toLowerCase();
  const tabs = <div className={"gallery-tabs" + (library ? " library-selected" : "")}>
    <button className={!library ? "active" : ""} aria-pressed={!library} onClick={() => { location.hash = "/learn"; }}><BookOpen /> Topics</button>
    <button className={library ? "active" : ""} aria-pressed={library} onClick={() => { location.hash = "/library"; }}><FlaskConical /> Example library</button>
    <span className="tab-indicator" aria-hidden="true" />
  </div>;
  return <main className={library ? "learn-gallery library" : "learn-gallery"} onScroll={event => onCompact(event.currentTarget.scrollTop > 48)}>
    <div className="learn-gallery-inner">
      <div className="gallery-heading">
        <div>
          <h1>Learn Rust through Python</h1>
          {!library && <p>Explore concepts, compare code and try recorded examples.</p>}
        </div>
      </div>
      {library ? <ExampleLibrary cards={cards} motion={motion}>{tabs}</ExampleLibrary> : <>
        {tabs}
        <label className="gallery-search">
          <Search />
          <span className="floating-label">Search topics</span>
          <input type="search" aria-label="Search topics" placeholder=" " value={query} onChange={event => setQuery(event.target.value)} />
        </label>
        <TopicRoadmap filter={filter} completed={completed} staticMotion={motion === "static"} />
      </>}
    </div>
  </main>;
}
