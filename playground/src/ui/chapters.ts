import { topics as examples } from "./topics";
import book from "./rustBook.json" with { type: "json" };
import notes from "./studyNotes.json" with { type: "json" };
import checks from "./bookPractice.json" with { type: "json" };

// Numbering and paths follow https://doc.rust-lang.org/book/toc.html.
// Chapter 2 is a standalone project, not a group with an invented 2.1.
export const appendix = "https://doc.rust-lang.org/book/appendix-00.html";
export const chapters = book.map(({ number, title, slug, sections }) => {
  const lessons = sections.map((s) => {
    const study = notes[s.number as keyof typeof notes];
    const practice = checks.filter((q) => s.practice?.includes(q.id));
    const pairs = examples.filter((e) => e.chapter === s.slug);
    return {
      id: s.slug,
      number: s.number,
      title: s.title,
      group: number + ". " + title,
      chapterNumber: number,
      practice,
      pairs,
      ...study,
    };
  });
  return { number, title, slug, lessons, description: lessons[0].why };
});
export const bookTopics = chapters.flatMap((c) => c.lessons);
export function resolveSection(id: string) {
  return bookTopics.find(
    (t) => t.id === id || t.pairs.some((e) => e.id === id),
  );
}

export type Chapter = (typeof chapters)[number];
export const ready = (c: Chapter, ids: string[]) =>
  c.lessons.length > 0 && c.lessons.every((l) => ids.includes(l.id));
export function completedChapters(ids: string[], confirmed: number[]) {
  return chapters
    .filter((c) => confirmed.includes(c.number) && ready(c, ids))
    .map((c) => c.number);
}
export function finish(chapter: Chapter, ids: string[], confirmed: number[]) {
  const done = completedChapters(ids, confirmed);
  if (!ready(chapter, ids)) return done;
  const current = chapters.find((c) => !done.includes(c.number));
  if (chapter.number !== current?.number) {
    return completedChapters(ids, [...done, chapter.number]);
  }

  for (const next of chapters.slice(chapter.number - 1)) {
    if (!ready(next, ids)) break;
    if (!done.includes(next.number)) done.push(next.number);
  }
  return done.sort((a, b) => a - b);
}
export function stage(n: number, current: number, done: number[]) {
  if (done.length === chapters.length) return "steel";
  if (n === current) return "active";
  if (!done.includes(n)) return "iron";
  return current - n >= 6 ? "deep" : current - n >= 3 ? "oxide" : "copper";
}
export function layout(width: number, height: number) {
  const cols = width < 900 ? 3 : 7,
    rows = 21 / cols;
  const dx = width / (cols + 0.8),
    dy = height / rows;
  const diameter = 2 * Math.floor(Math.min(32, dx * 0.28, dy * 0.16));
  const spriteHeight = dy >= 200 ? 50 : 25;
  const nodes = chapters.map((_, i) => {
    const row = Math.floor(i / cols),
      dir = row % 2 ? -1 : 1,
      col = dir === 1 ? i % cols : cols - 1 - (i % cols);
    const center = (row + (cols === 3 ? 0.46 : 0.47)) * dy;
    const amplitude =
      cols === 3 ? 0.046 : Math.min(0.106, (dy - 182) * 0.001 + 0.074);
    return {
      x: Math.round((col + 0.9) * dx),
      y: Math.round(center + Math.sin(i * 1.52 + 0.8) * dy * amplitude),
      direction: dir,
    };
  });
  // Snap samples of the same cubic used by the walker onto the pixel grid.
  const map = { width, height, nodes, diameter, dx, dy, spriteHeight };
  const edges = nodes.slice(1).map((_, i) => {
    let line = "",
      x = 0,
      y = 0;
    for (let j = 0; j <= 120; j++) {
      const p = point(map, i, j / 120),
        u = 2 * Math.round(p.x / 2),
        v = 2 * Math.round(p.y / 2);
      if (!j) line = "M" + u + " " + v;
      else {
        if (u !== x) line += "H" + u;
        if (v !== y) line += "V" + v;
      }
      x = u;
      y = v;
    }
    return line;
  });
  return { ...map, edges };
}
type Geometry = {
  nodes: { x: number; y: number; direction: number }[];
  dx: number;
  diameter: number;
};
export function point(map: Geometry, i: number, t: number) {
  const a = map.nodes[i],
    b = map.nodes[i + 1] ?? a,
    turn = a.x === b.x && a !== b;
  const f = t * t * (3 - 2 * t);
  return {
    x: turn
      ? a.x + a.direction * map.dx * 2.15 * t * (1 - t)
      : a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * f,
    direction: t < 0.5 ? a.direction : b.direction,
  };
}
export function pawPosition(map: Geometry, i: number, t: number) {
  const p = point(map, i, t);
  const radius = map.diameter / 2;
  const y = p.y - radius;
  const a = map.nodes[i],
    b = map.nodes[i + 1];
  // Tall phone rows need extra clearance around the outside of a turn.
  if (b && a.x === b.x) {
    const clearance = Math.sqrt(Math.max(0, radius * radius - (y - a.y) ** 2));
    p.x = a.x + a.direction * Math.max(Math.abs(p.x - a.x), clearance);
  }
  return { ...p, y };
}
