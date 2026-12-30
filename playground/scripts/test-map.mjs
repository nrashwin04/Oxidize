import { build } from "esbuild";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const { outputFiles } = await build({
  stdin: {
    contents:
      'export * from "./src/ui/chapters";export * from "./src/ui/topicProgress";',
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  format: "esm",
});
const {
  chapters,
  layout,
  pawPosition,
  completedChapters,
  finish,
  ready,
  stage,
  resolveSection,
  saveTopicCompletion,
  readAll,
  saveConfirmed,
  confirmations,
  temporary,
} = await import(
  "data:text/javascript;base64," +
    Buffer.from(outputFiles[0].contents).toString("base64")
);
assert.equal(chapters.length, 21);
const mapped = chapters.flatMap((c) => c.lessons.map((l) => l.id));
assert.equal(new Set(mapped).size, mapped.length);
const all = chapters.map((c) => c.number);
assert.equal(mapped.length, 80);
assert.deepEqual(
  chapters.map((c) => c.lessons.length),
  [3, 1, 5, 3, 3, 3, 5, 3, 3, 3, 3, 6, 4, 5, 6, 4, 6, 3, 3, 5, 3],
);
assert.equal(
  chapters.flatMap((c) => c.lessons.flatMap((l) => l.pairs)).length,
  19,
);
assert.equal(
  chapters.flatMap((c) => c.lessons.flatMap((l) => l.practice)).length,
  28,
);
assert.equal(resolveSection("hello").number, "1.2");
assert.equal(resolveSection("borrowing").number, "4.2");
assert.equal(resolveSection("maps").number, "8.3");
assert.equal(chapters[1].lessons[0].number, "2");
assert.equal(chapters[1].title, "Programming a Guessing Game");
assert.ok(!mapped.some((id) => id.includes("appendix")));
for (const c of chapters)
  for (const [i, l] of c.lessons.entries()) {
    assert.ok(l.id.startsWith(c.slug.slice(0, 5)));
    assert.equal(l.number, c.number === 2 ? "2" : c.number + "." + (i + 1));
    assert.ok(l.why && l.task && l.answer);
    for (const quiz of l.practice)
      assert.ok(quiz.code && quiz.choices[quiz.answer]);
  }
assert.deepEqual(completedChapters([], all), []);
assert.deepEqual(completedChapters(mapped, []), []);
assert.equal(ready({ lessons: [] }, mapped), false);
const store = new Map();
globalThis.localStorage = {
  getItem: (k) => store.get(k) ?? null,
  setItem: (k, v) => store.set(k, v),
};
store.set(
  "oxidise.completed",
  JSON.stringify(["hello", "shadow", "numbers", "arithmetic", "division"]),
);
store.set("oxidise.roadmap.confirmed.v2", "[1,2,3]");
assert.deepEqual(
  readAll().map((id) => resolveSection(id).number),
  ["1.2", "3.1", "3.2", "3.3"],
);
assert.deepEqual(confirmations(), []);
saveTopicCompletion(chapters[0].lessons[0].id, true);
saveTopicCompletion(chapters[0].lessons[2].id, true);
saveConfirmed(finish(chapters[0], readAll(), confirmations()));
assert.deepEqual(confirmations(), [1]);
assert.equal(
  chapters.find((c) => !confirmations().includes(c.number)).number,
  2,
);
assert.ok(!ready(chapters[1], readAll()));
store.clear();
for (const c of chapters) {
  for (const item of c.lessons) {
    assert.equal(ready(c, readAll()), false);
    assert.ok(!finish(c, readAll(), confirmations()).includes(c.number));
    saveTopicCompletion(item.id, true);
  }
  assert.ok(ready(c, readAll()));
  assert.ok(!confirmations().includes(c.number));
  saveConfirmed(finish(c, readAll(), confirmations()));
  assert.equal(confirmations().length, c.number);
}
assert.equal(stage(1, 21, confirmations()), "steel");
saveTopicCompletion("hello", false);
assert.equal(confirmations().length, 20);
saveTopicCompletion("hello", true);
assert.equal(confirmations().length, 20);
saveConfirmed(all);
assert.deepEqual(confirmations(), all);
const nine = all.slice(0, 9);
assert.deepEqual(
  [4, 5, 7, 8, 9, 10, 11].map((n) => stage(n, 10, nine)),
  ["deep", "oxide", "oxide", "copper", "copper", "active", "iron"],
);
globalThis.localStorage = {
  getItem() {
    throw Error();
  },
  setItem() {
    throw Error();
  },
};
for (const l of chapters[0].lessons) saveTopicCompletion(l.id, true);
saveConfirmed([1]);
assert.ok(temporary());
assert.deepEqual(confirmations(), [1]);
for (const [width, height] of [
  [1586, 790],
  [1440, 700],
  [1280, 520],
  [1024, 580],
  [844, 260],
  [768, 780],
  [430, 760],
  [390, 660],
  [390, 476],
  [320, 420],
]) {
  const map = layout(
    width,
    Math.max(height, width < 450 ? 2044 : width < 900 ? 1568 : 756),
  );
  const { nodes, edges, diameter, dx, dy } = map;
  for (let i = 0; i < nodes.length; i++) {
    const foot = pawPosition(map, i, 0);
    assert.equal(foot.x, nodes[i].x);
    assert.equal(foot.y, nodes[i].y - diameter / 2);
    assert.ok(foot.y >= map.spriteHeight);
    if (!i) continue;
    const end = pawPosition(map, i - 1, 1);
    assert.ok(Math.hypot(foot.x - end.x, foot.y - end.y) < 1e-6);
    for (let j = 0; j <= 100; j++) {
      const p = pawPosition(map, i - 1, j / 100);
      assert.ok(
        p.x > 0 && p.x < width && p.y >= map.spriteHeight && p.y < map.height,
      );
      for (const n of nodes)
        assert.ok(
          Math.hypot(p.x - n.x, p.y - n.y) >= diameter / 2 - 0.01,
          JSON.stringify({ width, p, n, diameter }),
        );
    }
  }
  assert.equal(edges.length, 20);
  assert.equal(nodes.length, 21);
  assert.ok(diameter <= Math.min(dx, dy));
  for (const [i, n] of nodes.entries()) {
    assert.ok(
      n.x - diameter / 2 >= 0 &&
        n.x + diameter / 2 <= width &&
        n.y - diameter / 2 >= 0 &&
        n.y + diameter / 2 + 45 < map.height,
    );
    if (i === 0) continue;
    const prev = nodes[i - 1];
    if (prev.direction === n.direction)
      assert.equal(Math.sign(n.x - prev.x), n.direction);
    else {
      assert.equal(prev.x, n.x);
      assert.equal(prev.direction, -n.direction);
    }
  }
}
const walk = JSON.parse(readFileSync("src/fleck/Fleck-Walk.json", "utf8"));
const png = readFileSync("public/fleck/" + walk.image);
assert.equal(png.readUInt32BE(16), walk.width);
assert.equal(png.readUInt32BE(20), walk.height);
for (const [row, dir] of ["right", "left"].entries()) {
  const clip = walk.animations["walk-" + dir];
  assert.equal(clip.frames.length, 8);
  clip.frames.forEach((f, i) =>
    assert.deepEqual([f.x, f.y, f.w, f.h], [48 * i, row * 48, 48, 48]),
  );
  assert.equal(
    clip.frames.reduce((ms, f) => ms + f.durationMs, 0),
    1200,
  );
}
console.log(
  "21 chapters, 19 linked lessons, progress, 10 map sizes and both walking clips passed",
);
