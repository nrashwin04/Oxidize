// DOM-free check. Canvas painting and Monaco token colors require Playwright.
import { build } from "esbuild";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const root = fileURLToPath(new URL("../", import.meta.url));
const {
  outputFiles: [bundle],
} = await build({
  absWorkingDir: root,
  stdin: {
    resolveDir: root,
    loader: "tsx",
    contents: [
      'import { renderToStaticMarkup } from "react-dom/server";',
      'import {TopicRoadmap} from "./src/ui/TopicRoadmap";',
      'import {LearnIndex} from "./src/ui/LearnIndex";',
      'export const library=()=>renderToStaticMarkup(<LearnIndex initialLibrary motion="hidden"/>);',
      'import {chapters} from "./src/ui/chapters";',
      "export {chapters};",
      'export const renderSection=id=>renderToStaticMarkup(<Learn id={id} motion="hidden" open={()=>{}}/>);',
      'export const roadmap=()=>renderToStaticMarkup(<TopicRoadmap motion="hidden"/>);',
      'import {Learn} from "./src/ui/Learn";',
      'import {Memory} from "./src/ui/Memory";',
      'import {topics} from "./src/ui/topics";',
      'export const pages=topics.map(t=>[t.id,renderToStaticMarkup(<Learn id={t.id} motion="hidden" open={()=>{}}/>)]);',
      "export const step=(event,i)=>renderToStaticMarkup(<Memory event={event} step={i}/>);",
    ].join("\n"),
  },
  define: { "import.meta.env.BASE_URL": JSON.stringify("/") },
  bundle: true,
  platform: "node",
  format: "esm",
  jsx: "automatic",
  loader: { ".css": "empty" },
  write: false,
  plugins: [
    {
      name: "dom-free",
      setup(b) {
        b.onResolve({ filter: /\/(editor\/setup|fleck\/Fleck)$/ }, (args) => ({
          path: args.path,
          namespace: "stand-in",
        }));
        b.onLoad({ filter: /.*/, namespace: "stand-in" }, () => ({
          contents:
            'export function Fleck(){return null};export const monaco={editor:{tokenize:t=>t.split("\\n").map(()=>[{type:"plain",offset:0}])}};',
        }));
      },
    },
  ],
});
globalThis.require = createRequire(import.meta.url);
globalThis.localStorage = { getItem: () => null };
const { pages, step, roadmap, chapters, renderSection, library } = await import(
  "data:text/javascript;base64," +
    Buffer.from(bundle.contents).toString("base64")
);
for (const [id, html] of pages) {
  assert.equal((html.match(/class="book-code"/g) || []).length, 2, id);
  assert.match(html, /Open in Playground/);
  assert.match(html, /Show answer/);
  for (const label of [
    "main.py",
    "main.rs",
    "Fleck explains",
    "Recorded output",
    "Memory",
    "On this page",
    "Try it",
  ]) {
    assert.ok(html.includes(label), id + " missing " + label);
  }
  assert.doesNotMatch(html, /welcome-ascii/);
  assert.match(html, /https:\/\/doc.rust-lang.org\/book\/ch/);
}
const records = JSON.parse(
  readFileSync(new URL("../src/verified.json", import.meta.url)),
);
const {
  instance: { exports: engine },
} = await WebAssembly.instantiate(
  readFileSync(new URL("../dist/oxidize.wasm", import.meta.url)),
);
const bytes = Buffer.from(records[0].source);
const start = engine.prepare(bytes.length);
new Uint8Array(engine.memory.buffer, start, bytes.length).set(bytes);
const ptr = engine.translate();
const event = JSON.parse(
  Buffer.from(engine.memory.buffer, ptr, engine.output_len()).toString(),
).memory[0];
assert.match(step(event, 0), /Before the call/);
assert.match(step(event, 1), /pointer shared/);
assert.doesNotMatch(step(event, 2), /pointer shared/);
assert.match(step(event, 2), /result = 50/);
console.log(
  pages.length,
  "lesson pages and 3 memory steps rendered without a DOM",
);

const data = new Map();
globalThis.localStorage = { getItem: (key) => data.get(key) ?? null };
const set = (key, items) => data.set(key, JSON.stringify(items));
const all = chapters.flatMap((c) => c.lessons);
const completed = "oxidise.book.confirmed.v1";
const key = "oxidise.book.sections.v1";
for (const l of all) {
  const html = renderSection(l.id);
  assert.ok(
    html.includes("https://doc.rust-lang.org/book/" + l.id + ".html"),
    l.id,
  );
  assert.ok(
    html.includes('value="' + l.id + '" selected=""') ||
      html.includes('selected="" value="' + l.id + '"'),
    l.id,
  );
  assert.ok(
    html.includes("Mark complete") && html.includes("Back to roadmap"),
    l.id,
  );
  assert.equal((html.match(/<option /g) || []).length >= 80, true);
}
console.log(all.length, "book sections rendered with matching references");
const first = roadmap();
const grid = library();
assert.match(grid, /class="example-grid"/);
assert.equal((grid.match(/class="example-card"/g) ?? []).length, records.length);
assert.doesNotMatch(grid, /Learn Rust through Python|Example layout|>Stack<|>Grid</);
assert.match(first, /class="learn-destinations"><button aria-current="page">Roadmap<\/button><button>Example library/);
assert.match(grid, /class="learn-destinations"><button>Roadmap<\/button><button aria-current="page">Example library/);
console.log("Shared Learn navigation and grid-only library rendered with all examples");
assert.equal((first.match(/class="route-stop"/g) || []).length, 21);
assert.match(first, /Start chapter/);
assert.doesNotMatch(first, /Complete chapter/);
set(
  key,
  all.filter((l) => l.number !== "10.3").map((l) => l.id),
);
set(completed, [1, 2, 3, 4, 5, 6, 7, 8, 9]);
const partial = roadmap();
assert.match(partial, /Continue chapter/);
assert.doesNotMatch(partial, /Complete chapter/);
for (const stage of ["deep", "oxide", "copper", "active", "iron"])
  assert.ok(partial.includes("map-disc " + stage));
set(
  key,
  all.map((l) => l.id),
);
assert.match(roadmap(), /Complete chapter/);
set(
  completed,
  chapters.map((c) => c.number),
);
const mastered = roadmap();
assert.match(mastered, /Roadmap mastered/);
assert.equal((mastered.match(/map-disc steel/g) || []).length, 21);
console.log(
  "Roadmap rendered with 21 nodes, gated confirmation, five progress states and steel restoration",
);
