import { test, expect, type Page } from "@playwright/test";
import samples from "../src/verified.json" with { type: "json" };
const button = (p: Page, name: string) =>
  p.getByRole("button", { name, exact: true });
const tab = (p: Page, name: string) => p.getByRole("tab", { name, exact: true });
const open = async (p: Page) => {
  p.on("pageerror", (err) => console.error(err.message));
  await openCase(p, "borrowing");
  await expectPrediction(p, "50\n[12, 18, 20]");
  await p.evaluate(() => document.fonts.ready);
};
async function expectPrediction(p: Page, text: string) {
  await tab(p, "Output").click();
  await expect(p.locator(".console > pre")).toHaveText(text, { timeout: 12000 });
  await tab(p, "Explain").click();
}
async function openCase(p: Page, id: string) {
  await p.goto("/#/learn/" + id);
  await button(p, "Open in Playground").click();
}
async function replace(p: Page, source: string) {
  await p.locator(".python .view-lines").click({ position: { x: 30, y: 15 } });
  await p.keyboard.press("Control+a");
  await p.evaluate((text) => navigator.clipboard.writeText(text), source);
  await p.keyboard.press("Control+v");
}
test("the bottom drawer opens over the editors and closes without resizing them", async ({ page: p }) => {
  await p.goto("/#/editor/example/borrowing");
  const editors = p.locator(".editors");
  const drawer = p.getByRole("region", { name: "Playground drawer" });
  const explain = tab(p, "Explain");
  await expect(button(p, "Open bottom drawer")).toHaveAttribute("aria-expanded", "false");
  const initial = (await editors.boundingBox())!;
  await explain.click();
  await expect(button(p, "Close bottom drawer")).toHaveAttribute("aria-expanded", "true");
  await expect.poll(async () => (await drawer.boundingBox())!.height).toBe(225);
  const opened = (await drawer.boundingBox())!;
  expect(opened.y).toBeLessThan(initial.y + initial.height);
  expect(await editors.boundingBox()).toEqual(initial);
  await p.keyboard.press("Escape");
  await expect(button(p, "Open bottom drawer")).toBeFocused();
  await expect(button(p, "Open bottom drawer")).toHaveAttribute("aria-expanded", "false");
  expect(await editors.boundingBox()).toEqual(initial);
});
test("inspector tabs slide to the selected panel and support keyboard navigation", async ({ page: p }) => {
  await p.goto("/#/editor/example/borrowing");
  const explain = tab(p, "Explain");
  const memory = tab(p, "Memory");
  const output = tab(p, "Output");
  const indicator = p.getByRole("tablist", { name: "Playground inspector" })
    .locator(".animated-tabs-indicator");
  await expect(explain).toHaveAttribute("tabindex", "0");
  await explain.press("ArrowRight");
  await expect(memory).toBeFocused();
  await expect(memory).toHaveAttribute("aria-selected", "true");
  await expect(p.getByRole("tabpanel", { name: "Memory" })).toBeVisible();
  await expect(indicator).toBeVisible();
  await memory.press("End");
  await expect(output).toBeFocused();
  await expect(output).toHaveAttribute("aria-selected", "true");
  await expect.poll(async () => (await indicator.boundingBox())!.x)
    .toBeCloseTo((await output.boundingBox())!.x, 0);
  await p.emulateMedia({ reducedMotion: "reduce" });
  await output.press("Home");
  await expect(explain).toBeFocused();
  await expect(p.getByRole("tabpanel", { name: "Explain" })).toBeVisible();
  await expect.poll(async () => (await indicator.boundingBox())!.x)
    .toBeCloseTo((await explain.boundingBox())!.x, 0);
});
test("inspector tabs respond to touch with reduced motion", async ({ browser, baseURL }) => {
  const p = await browser.newPage({
    baseURL,
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: "reduce",
  });
  try {
    await p.goto("/#/editor/example/borrowing");
    await tab(p, "Memory").tap();
    await expect(p.getByRole("tabpanel", { name: "Memory" })).toBeVisible();
    await tab(p, "Output").tap();
    await expect(p.getByRole("tabpanel", { name: "Output" })).toBeVisible();
    expect(await p.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  } finally {
    await p.close();
  }
});
test("linked editors, fixture, live edits, recovery and resize", async ({
  page: p,
}) => {
  await open(p);
  await p.screenshot({ path: "test-results/desktop.png" });
  await expect(p.locator(".python .code-block-tab")).toHaveText("main.py");
  await expect(p.locator(".rust .code-block-tab")).toHaveText("main.rs");
  await expect(p.locator('.python [data-slot="code-block-footer"]')).toContainText(
    `${samples[0].source.split("\n").length} lines`,
  );
  await expect(p.locator(".python .linked-number")).toHaveText("5");
  await expect(p.locator(".rust .linked-number")).toHaveText("7");
  const copyPython = button(p, "Copy Python");
  await copyPython.click();
  await expect(copyPython).toHaveText("Copied");
  await expect
    .poll(() =>
      p.evaluate(async () =>
        (await navigator.clipboard.readText()).replaceAll("\r\n", "\n"),
      ),
    )
    .toBe(samples[0].source);
  await button(p, "Copy").click();
  await expect
    .poll(() =>
      p.evaluate(async () =>
        (await navigator.clipboard.readText()).replaceAll("\r\n", "\n"),
      ),
    )
    .toBe(samples[0].rust);
  await tab(p, "Output").click();
  await p.getByText("Saved verification").click();
  await expect(p.getByText(/Python and Rust produced matching output/)).toBeVisible();
  await tab(p, "Explain").click();
  await button(p, "Previous step").click();
  await expect(p.locator(".rust .linked-number")).toHaveText("6");
  await p
    .locator(".python .view-line")
    .nth(4)
    .click({ position: { x: 30, y: 10 } });
  await expect(p.locator(".rust .linked-number")).toHaveText("7");
  await p.getByRole("switch", { name: "Link lines" }).click();
  await expect(p.locator(".rust .linked-number")).toHaveCount(0);
  await p.getByRole("switch", { name: "Link lines" }).click();
  await replace(p, samples[0].source.replace("20", "25"));
  await expectPrediction(p, "55\n[12, 18, 25]");
  await expect(p.locator(".rust .view-lines")).toContainText("25");
  await tab(p, "Output").click();
  await expect(p.getByText("Saved verification")).toHaveCount(0);
  await tab(p, "Explain").click();
  await replace(
    p,
    "\n\n" +
      samples[0].source
        .replaceAll("scores", "points")
        .replaceAll("total", "tally"),
  );
  await expect(p.locator(".rust .view-lines")).toContainText("tally");
  await expect(p.locator('.python [data-slot="code-block-footer"]')).toContainText(
    `${samples[0].source.split("\n").length + 2} lines`,
  );
  await p
    .locator(".python .view-line")
    .nth(6)
    .click({ position: { x: 22, y: 10 } });
  await expect(p.locator(".rust .linked-number")).toHaveText("7");
  await expect(p.locator(".explanation")).toContainText("tally");
  await replace(p, "x = 2\nprint(");
  await expect(p.locator(".location-error")).toContainText("Line 2");
  await expect(p.locator(".file em")).toBeVisible();
  await expect(button(p, "Copy")).toBeDisabled();
  await replace(p, "def generate(x: int) -> int:\n    yield x");
  await expect(p.locator(".explanation [role=alert]")).toContainText("yield");
  await replace(p, samples[0].source);
  await expectPrediction(p, "50\n[12, 18, 20]");
  await expect(p.locator(".explanation [role=alert]")).toHaveCount(0);
  await replace(
    p,
    'name = "Ashwin nair"\nage = 22\nheight = 178.5\nprint(height)',
  );
  await expectPrediction(p, "178.5");
  await expect(p.locator(".rust .view-lines")).toContainText("178.5");
  await replace(
    p,
    'details=["Ashwin Nair", 22, 179]\n\nfor i in range (len(details)):\n    print(i)',
  );
  await expectPrediction(p, "0\n1\n2");
  await replace(
    p,
    'details=["Ashwin Nair", 22, 179]\n\nfor i in range (len(details)):\n    print(details[i])',
  );
  await expectPrediction(p, "Ashwin Nair\n22\n179");
  for (const axis of ["vertical", "horizontal"]) {
    const grip = p.locator(".divider." + axis);
    await grip.focus();
    await p.keyboard.press(axis === "vertical" ? "ArrowRight" : "ArrowUp");
    await expect(grip).toHaveAttribute(
      "aria-valuenow",
      axis === "vertical" ? "53" : "28",
    );
  }
});
test("three memory steps, mutations and moves", async ({ page: p }) => {
  await open(p);
  await tab(p, "Memory").click();
  await expect(p.locator(".story")).toContainText("Before the call");
  await expect(p.locator(".cells span")).toHaveText(["12", "18", "20"]);
  await button(p, "Next step").click();
  await expect(p.locator(".story")).toContainText("Inside total()");
  await expect(p.locator(".python .linked-number")).toHaveText("2");
  await expect(p.locator(".pointer.shared")).toBeVisible();
  await p.screenshot({ path: "test-results/memory.png" });
  await button(p, "Next step").click();
  await expect(p.locator(".story")).toContainText("result = 50");
  await expect(p.locator(".pointer.shared")).toHaveCount(0);
  await button(p, "Previous step").click();
  for (const id of ["mutable", "move", "arithmetic"]) {
    await openCase(p, id);
    await expectPrediction(p, samples.find((e) => e.id === id)!.pythonOutput);
    await tab(p, "Memory").click();
    if (id === "arithmetic") await expect(p.locator(".notice")).toBeVisible();
    else {
      await button(p, "Next step").click();
      await expect(
        p.locator(id === "move" ? ".dropped" : ".pointer.mutable"),
      ).toBeVisible();
    }
  }
});

test("line selection preserves the active inspector tab", async ({ page: p }) => {
  await open(p);
  const line = (n: number) => p.locator(".python .view-line").nth(n - 1);
  await tab(p, "Explain").click();
  await line(5).click();
  await expect(tab(p, "Explain")).toHaveClass(/active/);
  await tab(p, "Memory").click();
  await line(5).click();
  await expect(tab(p, "Memory")).toHaveClass(/active/);
  await expect(p.locator(".diagram")).toBeVisible();
  await expect(p.locator(".content .fleck-slot canvas")).toBeVisible();
  await line(7).click();
  await expect(tab(p, "Memory")).toHaveClass(/active/);
  await expect(p.locator(".walk .notice")).toBeVisible();
  await expect(p.locator(".content .fleck-slot canvas")).toBeVisible();
  await tab(p, "Output").click();
  await line(5).click();
  await expect(tab(p, "Output")).toHaveClass(/active/);
  await expect(p.locator(".content .fleck-slot canvas")).toBeVisible();
  await expect(p.locator(".console > pre")).toHaveText("50\n[12, 18, 20]");
});

test("mobile memory shows Fleck, the explanation and the diagram", async ({ browser, baseURL }) => {
  const p = await browser.newPage({
    baseURL,
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  await p.goto("/#/editor/example/borrowing");
  await tab(p, "Memory").tap();
  await expect(p.locator(".diagram")).toBeVisible();
  await expect(p.locator(".content .fleck-slot canvas")).toBeVisible();
  await expect(p.locator(".story")).toBeVisible();
  expect(await p.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await p.close();
});
test("iPhone-sized tabs, touch and reduced motion", async ({ browser, baseURL }) => {
  const p = await browser.newPage({
    baseURL,
    isMobile: true,
    hasTouch: true,
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  await open(p);
  await p.screenshot({ path: "test-results/mobile.png" });
  const sprite = p.locator(".lesson-body canvas");
  await expect(sprite).toHaveAttribute("data-frame", "0");
  await expect(sprite).toHaveCSS("width", "96px");
  await p
    .locator(".python .view-line")
    .nth(3)
    .tap({ position: { x: 22, y: 10 } });
  await button(p, "main.rs").tap();
  await expect(p.locator(".rust .linked-number")).toHaveText("6");
  await button(p, "main.py").tap();
  await expect(p.locator(".python .linked-number")).toHaveText("4");
  await expect(sprite).toHaveAttribute("data-frame", "0");
  for (const title of ["Memory", "Output", "Explain"]) {
    await tab(p, title).tap();
    expect(await p.evaluate(() => document.documentElement.scrollWidth)).toBe(
      390,
    );
  }
  await button(p, "Settings").tap();
  await expect(p.locator("dialog")).toBeVisible();
  await p.keyboard.press("Escape");
  await expect(p.locator("dialog")).not.toBeVisible();
  await p.close();
});
for (const width of [320, 1440]) {
  test("Playground controls and share link at " + width, async ({ page: p }) => {
    await p.setViewportSize({ width, height: 844 });
    await p.goto("/#/editor/example/borrowing");
    const run = p.getByRole("button", { name: /^Run/ });
    await expect(run).toBeEnabled();
    const toolbar = p.locator(".toolbar");
    await expect(toolbar.getByRole("switch")).toHaveCount(2);
    await expect(toolbar.getByRole("button", { name: /^Run/ })).toBeVisible();
    const linkLines = (await toolbar.getByRole("switch", { name: "Link lines" }).boundingBox())!;
    const play = (await run.boundingBox())!;
    expect(play.x).toBeGreaterThan(linkLines.x);
    expect(play.y + play.height / 2).toBeCloseTo(linkLines.y + linkLines.height / 2, 0);
    expect(await p.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await run.hover();
    await expect(run).toHaveCSS("color", "rgb(152, 195, 121)");
    const share = button(p, "Share");
    await share.click();
    const dialog = p.getByRole("dialog", { name: "Share" });
    const link = dialog.getByRole("textbox", { name: "Playground link" });
    await expect(link).toHaveValue(/#\/share\/.+/);
    const url = await link.inputValue();
    await dialog.getByRole("button", { name: "Copy link" }).click();
    await expect(dialog.getByRole("button", { name: "Link copied" })).toBeVisible();
    expect(await p.evaluate(() => navigator.clipboard.readText())).toBe(url);
    await p.keyboard.press("Escape");
    await expect(share).toBeFocused();
    await button(p, "Settings").click();
    const settings = p.getByRole("dialog", { name: "Settings" });
    const size = settings.getByRole("slider", { name: "Editor font size" });
    await size.press("End");
    await expect(size).toHaveValue("22");
    await expect(settings.getByRole("combobox", { name: "Fleck", exact: true })).toBeVisible();
  });
}
test("Fleck reacts to taps, reveals the easter egg, and returns to memory", async ({ page: p }) => {
  await open(p);
  await tab(p, "Memory").click();
  const fleck = button(p, "Say hello to Fleck");
  const sprite = p.locator(".content .fleck-slot canvas");
  await fleck.click();
  await expect(sprite).toHaveAttribute("data-clip", "click-reaction");
  for (let i = 0; i < 4; i++) await fleck.click();
  await expect(sprite).toHaveAttribute("data-clip", "easter-egg");
  await expect(sprite).toHaveAttribute("data-clip", "inspecting-memory", { timeout: 6000 });
});

test("all Fleck clips and one-shot return", async ({ page: p }) => {
  await open(p);
  await button(p, "Settings").click();
  const select = p.getByLabel("Fleck animation");
  const manifest = await (await p.request.get("/fleck/Fleck.json")).json();
  const ids =
    "idle greeting typing thinking transpiling compiling success syntax-error compilation-error borrow-checker-error ownership-transfer immutable-borrowing mutable-borrowing memory-allocation memory-deallocation teaching inspecting-memory bug-hunting warning running-code benchmarking confused frustrated laughing click-reaction dragging landing sleeping waking-up easter-egg".split(
      " ",
    );
  expect(Object.keys(manifest.animations)).toEqual(ids);
  await expect(select.locator("option")).toHaveCount(ids.length);
  await p.clock.install();
  await p.clock.pauseAt(new Date(Date.now() + 1500));
  await button(p, "Replay").click();
  for (const id of ids) {
    const clip = manifest.animations[id];
    expect(clip.frames.length).toBe(clip.frameCount);
    await select.selectOption(id);
    await p.clock.runFor(32);
    await p.clock.runFor((clip.frameCount - 1) * clip.frameDurationMs);
    await expect(p.locator(".gallery canvas")).toHaveAttribute(
      "data-frame",
      String(clip.frameCount - 1),
    );
    await p.clock.runFor(clip.frameDurationMs);
    await expect(p.locator(".gallery canvas")).toHaveAttribute(
      "data-frame",
      String(clip.loop ? 0 : clip.frameCount - 1),
    );
  }
  await button(p, "Close").click();
  await button(p, "Say hello to Fleck").click();
  await p.clock.runFor(100);
  await expect(p.locator(".lesson-body canvas")).toHaveAttribute(
    "data-clip",
    "click-reaction",
  );
  await p.clock.runFor(1000);
  await p.clock.runFor(1800);
  await expect(p.locator(".lesson-body canvas")).toHaveAttribute(
    "data-clip",
    "idle",
  );
});

test("Fleck renders on a lesson without public sprite requests", async ({page}) => {
  await page.route("**/fleck/**", route => route.abort());
  await page.goto("/#/learn/borrowing");
  const sprite = page.locator(".lesson-explain canvas");
  await expect(sprite).toHaveAttribute("data-clip","teaching");
  expect(await sprite.evaluate((el: HTMLCanvasElement) =>
    el.getContext("2d")!.getImageData(0,0,48,48).data.some((v,i) => i%4 === 3 && v > 0)
  )).toBe(true);
});
