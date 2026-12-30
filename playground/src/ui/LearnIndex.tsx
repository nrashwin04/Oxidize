import { type Mode } from "../fleck/Fleck";
import examples from "../verified.json";
import { ExampleLibrary } from "./ExampleLibrary";
import type { LearnCard } from "./LearnCard";
import { TopicRoadmap } from "./TopicRoadmap";

import { topics } from "./topics";
import "./learn.css";

const recordedExamples: Record<
  string,
  { title: string; description: string; group: string }
> = {
  arguments: {
    group: "Functions",
    title: "Function arguments and defaults",
    description:
      "Call the same Python function with positional and keyword arguments, then see how Rust passes every value explicitly.",
  },
  builtins: {
    group: "Collections",
    title: "Python built-ins and Rust iterators",
    description:
      "Compare sorting, reversing, and truth checks with the methods Rust uses to work through a list.",
  },
  sets: {
    group: "Collections",
    title: "Sets and frozen sets",
    description:
      "See how Rust represents sets and expresses membership, unions, intersections, and differences.",
  },
  match: {
    group: "Control flow",
    title: "Pattern matching",
    description:
      "Compare Python’s match statement with Rust match arms that handle alternatives, guards, and the default case.",
  },
};

const introductory = [
  { id: "shadow", title: "Variables and types" },
  { id: "loops", title: "For loops" },
  { id: "arithmetic", title: "Functions" },
];

function levelFor(id: string): LearnCard["level"] {
  if (
    [
      "hello",
      "shadow",
      "numbers",
      "division",
      "arithmetic",
      "conditions",
      "loops",
    ].includes(id)
  )
    return "Beginner";
  if (
    [
      "recursion",
      "aliases",
      "mutable",
      "collections",
      "details",
      "match",
    ].includes(id)
  )
    return "Advanced";
  return "Intermediate";
}

const cards = examples
  .map((example) => {
    const topic = topics.find((topic) => topic.id === example.id);
    const notes = recordedExamples[example.id];
    const intro = introductory.find((item) => item.id === example.id);
    return {
      ...example,
      title: intro?.title ?? topic?.title ?? notes?.title ?? example.id,
      lessonTitle: topic?.title,
      level: levelFor(example.id),
      description: topic?.why ?? notes?.description,
      group:
        topic?.group === "First steps"
          ? "Basics"
          : (topic?.group ?? notes?.group ?? "Other"),
      href: `#/editor/example/${example.id}`,
    };
  })
  .sort((a, b) => introRank(a.id) - introRank(b.id));

function introRank(id: string) {
  const index = introductory.findIndex((item) => item.id === id);
  return index === -1 ? introductory.length : index;
}

export function LearnIndex({
  motion,
  initialLibrary: library = false,
}: {
  motion: Mode;
  initialLibrary?: boolean;
}) {
  if (!library) return <TopicRoadmap motion={motion} />;
  return (
    <main className="learn-gallery library" aria-label="Example library">
      <ExampleLibrary cards={cards} motion={motion} />
    </main>
  );
}
