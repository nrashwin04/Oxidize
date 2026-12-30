import { test, expect } from "@playwright/test";

test("the introductory row, difficulty filters and search shortcut work across views", async ({ page }) => {
  await page.goto("/#/library");
  const titles = page.locator(".example-grid h2");
  await expect(titles.nth(0)).toHaveText("Variables and types");
  await expect(titles.nth(1)).toHaveText("For loops");
  await expect(titles.nth(2)).toHaveText("Functions");
  const cards = page.locator(".example-grid .example-card");
  const row = await cards.evaluateAll(nodes => nodes.slice(0, 4).map(node => node.getBoundingClientRect().top));
  expect(row[0]).toBe(row[2]);
  expect(row[3]).toBeGreaterThan(row[0]);
  const total = await cards.count();
  let filtered = 0;
  for (const level of ["Beginner", "Advanced", "Intermediate"]) {
    await page.getByRole("button", { name: level, exact: true }).click();
    await expect(cards.first()).toBeVisible();
    await expect(cards.filter({ hasNotText: level })).toHaveCount(0);
    filtered += await cards.count();
  }
  expect(filtered).toBe(total);
  await page.keyboard.press("/");
  const search = page.getByRole("searchbox");
  await expect(search).toBeFocused();
  await search.fill("borrowing a list");
  await page.getByRole("button", { name: "Stack", exact: true }).click();
  await expect(page.locator("[data-front] h2")).toHaveText("Borrowing a list");
  await page.getByRole("button", { name: "Beginner", exact: true }).click();
  await expect(page.getByText("No matching examples")).toBeVisible();
  await page.getByRole("button", { name: "Show all examples" }).click();
  await expect(page.getByRole("button", { name: "All levels" })).toHaveAttribute("aria-pressed", "true");
  await search.fill("Variables and shadowing");
  await expect(page.locator("[data-front] h2")).toHaveText("Variables and types");
});

test("grid previews and full comparisons link statements in both directions", async ({ page }) => {
  await page.goto("/#/library");
  await expect(page.getByRole("button", { name: "Grid", exact: true })).toHaveAttribute("aria-pressed", "true");
  const card = page.locator(".example-card").filter({ hasText: "Borrowing a list" });
  await card.locator('[data-language="rust"] [data-line="6"]').hover();
  await expect(card.locator('[data-language="python"] .linked')).toHaveAttribute("data-line", "4");
  await card.locator("h2").click();
  const dialog = page.getByRole("dialog", { name: "Borrowing a list" });
  const python = dialog.locator('[data-language="python"]');
  const rust = dialog.locator('[data-language="rust"]');
  await python.locator('[data-line="5"]').hover();
  await expect(rust.locator(".linked")).toHaveAttribute("data-line", "7");
  await rust.locator('[data-line="2"]').hover();
  await expect(python.locator(".linked")).toHaveAttribute("data-line", "2");
  await dialog.getByRole("button", { name: "Next step" }).focus();
  await page.keyboard.press("Enter");
  await expect(python.locator(".linked")).toHaveAttribute("data-line", "4");
  await dialog.getByText("Recorded output").click();
  await expect(dialog.locator("details pre")).toContainText("50");
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
});

test("bookmarks persist and filters are shared by the grid and stack", async ({ page }) => {
  await page.goto("/#/library");
  const bookmark = page.getByRole("button", { name: "Bookmark Borrowing a list" });
  await bookmark.click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.reload();
  await expect(bookmark).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Saved", exact: true }).click();
  await page.getByRole("combobox", { name: "Filter by topic" }).selectOption("Ownership");
  await page.getByRole("searchbox").fill("SCORES.iter def");
  await expect(page.locator(".example-card")).toHaveCount(1);
  await page.getByRole("button", { name: "Stack", exact: true }).click();
  await page.locator("[data-front] h2").click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Bookmark Borrowing a list" }).click();
  await dialog.getByRole("button", { name: "Close comparison" }).click();
  await expect(page.getByText("No saved examples yet")).toBeVisible();
  await page.getByRole("button", { name: "Show all examples" }).click();
  await expect(page.getByRole("searchbox")).toBeFocused();
  await page.getByRole("button", { name: "Grid", exact: true }).click();
  await expect(page.locator(".example-grid h2").first()).toHaveText("Variables and types");
  await expect(bookmark).toHaveAttribute("aria-pressed", "false");
});

test.describe("touch library", () => {
  test.use({ hasTouch: true, viewport: { width: 360, height: 800 } });
  test("tap a statement and edit the selected example", async ({ page }) => {
    await page.goto("/#/library");
    await page.getByRole("button", { name: "Compare Function arguments and defaults" }).tap();
    const dialog = page.getByRole("dialog");
    await dialog.locator('[data-language="rust"] [data-line="6"]').tap();
    await expect(dialog.locator('[data-language="python"] .linked')).toHaveAttribute("data-line", "4");
    expect(await dialog.evaluate(el => el.scrollWidth - el.clientWidth)).toBe(0);
    await dialog.getByRole("link", { name: /Open in editor/ }).tap();
    await expect(page).toHaveURL(/#\/editor\/example\/arguments$/);
    await expect(page.locator(".python .view-lines")).toContainText("def");
    await page.goBack();
    await expect(page.locator(".example-grid")).toBeVisible();
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });
});

for (const width of [390, 1440]) {
  test(`card browsing works on library at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/#/library");
    await page.getByRole("button", { name: "Stack", exact: true }).click();
    const rail = page.locator(".learn-swap");
    await expect(rail).toBeVisible();
    await expect(page.locator(".learn-gallery canvas, .learn-swap img")).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Grid", exact: true })).toHaveAttribute("aria-pressed", "false");
    await expect(page.getByRole("button", { name: "Open playground", exact: true })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Previous card" })).toBeEnabled();
    const front = (await rail.locator("[data-front]").boundingBox())!;
    const previous = (await page.getByRole("button", { name: "Previous card" }).boundingBox())!;
    const next = (await page.getByRole("button", { name: "Next card" }).boundingBox())!;
    expect(previous.x + previous.width / 2).toBeLessThan(front.x);
    expect(next.x + next.width / 2).toBeGreaterThan(front.x + front.width);
    expect(previous.y).toBeCloseTo(next.y, 0);
    if (width === 1440) expect(front.width).toBeGreaterThan(850);
    await page.getByRole("button", { name: "Next card" }).click();
    await expect(rail.locator('[data-front] h2')).toHaveText("For loops");
    await rail.focus();
    await page.keyboard.press("ArrowLeft");
    await expect(rail.locator('[data-front] h2')).toHaveText("Variables and types");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await rail.locator('[data-front] a').click();
    await expect(page).toHaveURL(/#\/editor\/example\/shadow$/);
  });
}

test("landing arrow reveal keeps its action and keyboard focus", async ({ page }) => {
  await page.goto("/");
  const button = page.getByRole("button", { name: "Start coding" });
  await button.hover();
  await expect.poll(() => button.locator(".arrow-reveal-badge").evaluate(el => getComputedStyle(el).transform))
    .not.toBe("matrix(1, 0, 0, 1, -18, -18)");
  await button.focus();
  await expect(button).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#\/editor$/);
});

test("landing button badge expands and the icon centers on hover", async ({ page }) => {
  await page.goto("/");
  const button = page.getByRole("button", { name: "Start coding" });
  await button.hover();
  const bounds = (await button.boundingBox())!;
  await expect.poll(async () => {
    const icon = (await button.locator(".arrow-reveal-icon").boundingBox())!;
    return Math.abs(icon.x + icon.width / 2 - bounds.x - bounds.width / 2);
  }).toBeLessThan(2);
  const badge = (await button.locator(".arrow-reveal-badge").boundingBox())!;
  expect(badge.width).toBeGreaterThan(bounds.width);
  await expect(button).toHaveCSS("box-shadow", "none");
});

test("a full card stays inside the stack area during next and previous swaps", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#/library");
  await page.getByRole("button", { name: "Stack", exact: true }).click();
  const rail = page.locator(".learn-swap");
  await expect(rail.locator("[data-front] h2")).toHaveText("Variables and types");
  for (const button of ["Next card", "Previous card"]) {
    const frames = await rail.evaluate(async (root, buttonName) => {
      const control = root.parentElement!.querySelector<HTMLButtonElement>(`[aria-label="${buttonName}"]`)!;
      const card = root.querySelector<HTMLElement>('[data-swap-index="0"]')!;
      const start = card.getBoundingClientRect().y - root.getBoundingClientRect().y;
      const endTime = performance.now() + 900;
      let excursion = 0;
      let outside = 0;
      control.click();
      while (performance.now() < endTime) {
        await new Promise(requestAnimationFrame);
        if (getComputedStyle(card).visibility === "hidden") continue;
        const bounds = root.getBoundingClientRect();
        const { top, bottom, left, right } = card.getBoundingClientRect();
        excursion = Math.max(excursion, top - bounds.top - start);
        outside = Math.max(outside, bounds.top - top, bottom - bounds.bottom, bounds.left - left, right - bounds.right);
      }
      return { excursion, outside };
    }, button);
    expect(frames.excursion).toBeGreaterThan(85);
    expect(frames.outside).toBeLessThanOrEqual(1);
  }
  await expect(rail.locator("[data-front] h2")).toHaveText("Variables and types");
});

test("wheel scroll swaps cards", async ({ page }) => {
  await page.goto("/#/library");
  await page.getByRole("button", { name: "Stack", exact: true }).click();
  const rail = page.locator(".learn-swap");
  await rail.hover();
  await page.mouse.wheel(0, 500);
  await expect(rail.locator('[data-front] h2')).toHaveText("For loops");
});

test("example cards follow a longer drag and return under the stack", async ({ page }) => {
  await page.goto("/#/library");
  await page.getByRole("button", { name: "Stack", exact: true }).click();
  const rail = page.getByRole("region", { name: "Example card stack" });
  const outgoing = rail.locator('[data-swap-index="0"]');
  const start = (await outgoing.boundingBox())!;
  const fromX = start.x + start.width / 2;
  const fromY = start.y + 75;
  await page.mouse.move(fromX, fromY);
  await page.mouse.down();
  await page.mouse.move(fromX - 105, fromY + 95, { steps: 12 });
  await expect.poll(async () => start.x - (await outgoing.boundingBox())!.x).toBeGreaterThan(65);
  await expect.poll(async () => (await outgoing.boundingBox())!.y - start.y).toBeGreaterThan(60);
  await page.mouse.up();

  const motion = await rail.evaluate(async root => {
    const card = root.querySelector<HTMLElement>('[data-swap-index="0"]')!;
    let outside = 0;
    let frontLayer = false;
    let backLayer = false;
    const end = performance.now() + 950;
    while (performance.now() < end) {
      await new Promise(requestAnimationFrame);
      const style = getComputedStyle(card);
      if (style.visibility === "hidden") continue;
      const area = root.getBoundingClientRect();
      const face = card.getBoundingClientRect();
      outside = Math.max(outside, area.left - face.left, face.right - area.right, area.top - face.top, face.bottom - area.bottom);
      frontLayer ||= Number(style.zIndex) >= 1000;
      backLayer ||= Number(style.zIndex) < 1000;
    }
    return { outside, frontLayer, backLayer };
  });
  expect(motion.outside).toBeLessThanOrEqual(1);
  expect(motion.frontLayer && motion.backLayer).toBe(true);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(rail.locator("[data-front] h2")).toHaveText("For loops");
});

test("an exposed card moves to the front and its link opens the example", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#/library");
  await page.getByRole("button", { name: "Stack", exact: true }).click();
  const side = page.locator('.card-swap-slot[data-swap-index="1"]');
  await expect(side).toBeVisible();
  const exposedPoint = () => side.evaluate(card => {
    const { top, right, bottom, left } = card.getBoundingClientRect();
    for (let y = top + 5; y < Math.min(bottom, innerHeight); y += 6) {
      for (let x = left + 5; x < Math.min(right, innerWidth); x += 6) {
        if (card.contains(document.elementFromPoint(x, y))) return { x, y };
      }
    }
    return null;
  });
  await expect.poll(exposedPoint).not.toBeNull();
  const point = await exposedPoint();
  await page.mouse.click(point!.x, point!.y);
  await expect(page.locator('[data-front] h2')).toHaveText("For loops");
  await page.getByRole("link", { name: /Open in editor: For loops/ }).click();
  await expect(page).toHaveURL(/#\/editor\/example\/loops$/);
});

test("the landing logo stays sharp and visible on hover", async ({ page }) => {
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "Switch to .py to .rs transpiler" });
  const logo = trigger.locator("img");
  await expect.poll(() => logo.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBe(1094);
  await trigger.hover();
  await expect(logo).toBeVisible();
  await expect(trigger).toHaveAttribute("data-word", "brand");
  await expect(trigger).toHaveCSS("box-shadow", "none");
  await expect(trigger).toHaveCSS("border-top-width", "0px");
  expect(await trigger.evaluate(el => getComputedStyle(el, "::after").content)).toBe("none");
});

for (const word of ["brand", "description"]) {
  test(`Start coding animates the ${word} into the live editor`, async ({ page }) => {
    await page.goto("/");
    const hero = page.locator(".glyph-trigger");
    if (word === "description") await hero.click();
    await page.getByRole("button", { name: "Start coding" }).click();
    await expect(page).toHaveURL(/#\/editor$/);
    const transition = page.locator(".editor-entrance");
    await expect(transition).toBeVisible();
    await expect(hero).toHaveAttribute("data-word", word);
    await expect(page.locator(".pane.python")).toBeVisible();
    await expect(transition).toHaveCSS("pointer-events", "none");
    await expect(transition).toHaveCount(0);
    await page.goBack();
    await expect(hero).toHaveAttribute("data-word", "brand");
    await expect(page.getByRole("button", { name: "Start coding" })).toBeEnabled();
  });
}

test("landing words stay centered with room around the glyphs", async ({ page }) => {
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "Switch to .py to .rs transpiler" });
  const canvas = page.locator(".glyph-trigger canvas");
  const bounds = () => page.locator(".glyph-trigger canvas").evaluate((el: HTMLCanvasElement) => {
    const pixels = el.getContext("2d")!.getImageData(0, 0, el.width, el.height).data;
    let top = el.height, bottom = 0, left = el.width, right = 0;
    for (let y = 0; y < el.height; y++) for (let x = 0; x < el.width; x++) {
      if (pixels[(y * el.width + x) * 4 + 3] > 100) {
        top = Math.min(top, y); bottom = Math.max(bottom, y);
        left = Math.min(left, x); right = Math.max(right, x);
      }
    }
    return { x: (left + right) / (2 * el.width), y: (top + bottom) / (2 * el.height),
      height: (bottom - top) / el.height };
  });
  const hero = (await trigger.boundingBox())!;
  const brand = (await trigger.locator("img").boundingBox())!;
  expect(brand.x + brand.width / 2).toBeCloseTo(hero.x + hero.width / 2, 0);
  expect(brand.y + brand.height / 2).toBeCloseTo(hero.y + hero.height / 2, 0);
  await expect(page.getByText("Click to switch")).toHaveCount(0);
  await trigger.click();
  await expect(canvas).toBeVisible();
  await page.mouse.move(0, 0);
  await expect.poll(async () => (await bounds()).height, { timeout: 10000 }).toBeGreaterThan(0.2);
  const description = await bounds();
  expect(Math.abs(description.x - .5)).toBeLessThan(.04);
  expect(Math.abs(description.y - .5)).toBeLessThan(.06);
  expect(description.height).toBeLessThan(.95);
  await page.screenshot({ path: "test-results/landing-description.png" });
});

test("translation guide keeps the hero in place when there is room and fits smaller screens", async ({ page }) => {
  for (const [width, height] of [[320, 568], [390, 844], [1366, 768], [1440, 900], [844, 390], [1920, 1080]]) {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    const glyph = page.locator(".glyph-trigger");
    const start = page.getByRole("button", { name: "Start coding" });
    const before = (await start.boundingBox())!;
    const glyphBefore = (await glyph.boundingBox())!;
    const summary = page.locator(".translation-guide summary");
    await summary.locator(".guide-disclosure").click();
    await expect(page.locator(".translation-stages li")).toHaveCount(6);
    await expect(page.getByText("Link the lines")).toBeVisible();
    await expect.poll(() => page.locator(".welcome").evaluate(el =>
      Math.max(el.scrollWidth - el.clientWidth, el.scrollHeight - el.clientHeight),
    ), { message: `expanded guide overflows at ${width}×${height}` }).toBeLessThanOrEqual(1);
    await expect(page.getByRole("region", { name: "Borrowing a list" })).toBeInViewport({ ratio: 1 });
    if (width === 1920) {
      expect((await start.boundingBox())!.y).toBeCloseTo(before.y, 0);
      expect((await glyph.boundingBox())!.height).toBeCloseTo(glyphBefore.height, 0);
    }
    if (width === 320) {
      expect((await glyph.boundingBox())!.height).toBeLessThan(glyphBefore.height);
    }
    await summary.focus();
    await page.keyboard.press("Enter");
    await expect(summary).toBeFocused();
    await expect.poll(async () => (await start.boundingBox())!.y).toBeCloseTo(before.y, 0);
  }
});

test("the branded landing switches to its description and opens the branded editor", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "OXIDISE, .py to .rs transpiler" })).toBeAttached();
  await expect(page.locator("header")).toHaveCount(0);
  const logo = page.locator(".welcome-wordmark");
  await expect(logo).toBeVisible();
  for (const size of [16, 32]) {
    const icon = await page.locator(`head link[rel="icon"][sizes="${size}x${size}"]`).evaluate((link: HTMLLinkElement) => link.href);
    expect((await page.request.get(icon)).ok()).toBe(true);
  }
  await page.screenshot({ path: "test-results/landing-glyph.png" });
  await page.getByRole("button", { name: "Switch to .py to .rs transpiler" }).click();
  await expect(page.getByRole("button", { name: "Switch to OXIDISE" })).toBeVisible();
  await expect(page.locator(".glyph-trigger canvas")).toBeVisible();
  await expect(logo).toHaveCSS("opacity", "0");
  await page.getByRole("button", { name: "Switch to OXIDISE" }).click();
  await expect(page.getByRole("button", { name: "Switch to .py to .rs transpiler" })).toBeVisible();
  await expect(logo).toHaveCSS("opacity", "1");
  await page.getByText("How translation works").click();
  await expect(page.getByText("Infer types and borrows")).toBeVisible();
  await page.getByRole("button", { name: "Start coding" }).click();
  await expect(page.locator("header")).toBeVisible();
  await expect(page.locator("header").getByRole("link", { name: "Oxidise", exact: true })).toBeVisible();
  await expect(page.locator("header .brand img")).toHaveAttribute("src", /oxidise-lockup\.png$/);
  await expect(page.locator(".placeholder").first()).toBeVisible();
  await expect(page).toHaveURL(/#\/editor$/);
});

test("landing guide shows the comparison and leaves extra actions in the IDE", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const sample = page.getByRole("region", { name: "Borrowing a list" });
  await expect(sample).toBeHidden();
  await page.getByText("How translation works", { exact: true }).click();
  await expect(sample.locator("mark")).toHaveText("&scores");
  await expect(page.locator(".welcome").getByRole("link")).toHaveCount(0);
  await expect(sample.getByRole("button")).toHaveCount(0);
  await page.getByRole("button", { name: "Start coding" }).click();
  await expect(page).toHaveURL(/#\/editor$/);
  await page.getByRole("button", { name: "Open menu", exact: true }).click();
  await expect(page.getByRole("button", { name: "Learn Rust", exact: true })).toBeVisible();
});

for (const width of [320, 390, 1440]) {
  test("landing reduced motion and centered actions " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await expect(page.locator(".welcome-wordmark")).toBeVisible();
    await page.getByRole("button", { name: "Switch to .py to .rs transpiler" }).click();
    await expect(page.locator(".rust-word")).toHaveText(".py to .rs Transpiler");
    await expect(page.locator(".rust-word")).toHaveCSS("color", "rgb(255, 224, 194)");
    await expect(page.locator(".glyph-trigger canvas")).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await page.getByRole("button", { name: "Start coding" }).click();
    await expect(page).toHaveURL(/#\/editor$/);
  });
}

test("opening an example paints the editor without a transition timeout", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/#/library");
  await page.getByRole("button", { name: "Compare Borrowing a list" }).click();
  // A hash change and DOM updates can both finish while the browser is still holding the old frame.
  await page.evaluate(() => {
    window.addEventListener("hashchange", () => {
      requestAnimationFrame(() => performance.mark("example-editor-frame"));
    }, { once: true });
  });
  await page.getByRole("dialog").getByRole("link", { name: /Open in editor/ }).click();
  await page.waitForFunction(() => performance.getEntriesByName("example-editor-frame").length > 0,
    undefined, { timeout: 2500, polling: 50 });
  await expect(page.locator(".python .view-lines")).toContainText("total");
  expect(errors).toEqual([]);
});

test("library cards open the IDE and only link existing topics", async ({ page }) => {
  await page.goto("/#/library");
  await page.getByRole("searchbox", { name: "Search examples" }).fill("borrowing a list");
  await page.getByRole("link", { name: /Borrowing a list/ }).click();
  await expect(page).toHaveURL(/#\/editor\/example\/borrowing$/);
  await expect(page.locator(".python .view-lines")).toContainText("total");
  await page.getByRole("link", { name: "Related topics" }).click();
  await expect(page.getByRole("heading", { name: "Borrowing a list" })).toBeVisible();
  await page.goto("/#/library");
  await page.getByRole("searchbox", { name: "Search examples" }).fill("frozenset");
  await page.getByRole("button", { name: "Compare Sets and frozen sets" }).click();
  await expect(page.getByText(/expresses membership, unions/)).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("link", { name: "Open in editor: Sets and frozen sets" }).click();
  await expect(page).toHaveURL(/#\/editor\/example\/sets$/);
  await expect(page.locator(".python .view-lines")).toContainText("frozenset");
  await expect(page.getByRole("link", { name: "Related topics" })).toHaveCount(0);
  await page.getByRole("button", { name: "Output", exact: true }).click();
  await expect(page.getByText("Saved verification")).toBeVisible();
});

for (const width of [390, 1440]) {
  test("topic gallery layout and sidebar " + width, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/#/editor");
    await expect(page.locator(".placeholder").first()).toBeVisible();
    if (width === 390) await page.getByRole("button", { name: "Open menu" }).click();
    await page.getByRole("button", { name: "Learn Rust" }).click();
    const search = page.getByRole("searchbox", { name: "Search topics" });
    await search.fill("no matching lesson");
    await expect(page.getByRole("status")).toHaveText(/No topics found/);
    await search.fill("Borrowing a list");
    const roadmap = page.getByRole("region", { name: "Learn Rust roadmap" });
    await expect(roadmap.getByRole("heading")).toHaveText("Ownership");
    await expect(roadmap.getByRole("link")).toHaveCount(1);
    const tab = page.getByRole("button", { name: "Topics", exact: true });
    expect(await tab.evaluate(el => getComputedStyle(el, "::after").content)).toBe("none");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await page.getByRole("link", { name: /Borrowing a list/ }).click();
    if (width !== 390) {
      await page.getByRole("button", { name: "Collapse sidebar" }).click();
      await expect(page.getByRole("button", { name: "Expand sidebar" })).toBeVisible();
      await page.getByRole("button", { name: "Expand sidebar" }).click();
      await expect(page.getByRole("button", { name: "Try it", exact: true })).toBeVisible();
    }
  });
}

test("reading all sections marks a topic complete on the roadmap", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 640 });
  await page.goto("/#/learn/borrowing");
  const article = page.locator(".book article");
  await expect(article.getByRole("heading", { name: "Borrowing a list" })).toBeVisible();
  await article.evaluate(element => element.scrollTo(0, element.scrollHeight));
  await expect(article.getByRole("button", { name: "Mark complete" })).toBeVisible();
  await page.waitForTimeout(1150);
  await expect(article.getByRole("button", { name: "Mark complete" })).toBeVisible();

  await article.evaluate(async element => {
    const step = Math.floor(element.clientHeight / 2);
    for (let top = 0; top < element.scrollHeight; top += step) {
      element.scrollTo(0, top);
      await new Promise(requestAnimationFrame);
    }
  });
  await expect(article.getByRole("button", { name: "Completed" })).toBeVisible();
  await page.goto("/#/learn");
  const roadmap = page.getByRole("region", { name: "Learn Rust roadmap" });
  await expect(roadmap.getByRole("heading", { level: 2 })).toHaveCount(4);
  await expect(roadmap.getByText("1 of 19 topics complete")).toBeVisible();
  await expect(roadmap.getByRole("link", { name: "Borrowing a list Complete" })).toBeVisible();
  await page.reload();
  await expect(roadmap.getByRole("link", { name: "Borrowing a list Complete" })).toBeVisible();
});

for (const width of [390, 1440]) {
  test("lesson navigation and progress " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/#/learn/borrowing");
    await expect(
      page.getByRole("heading", { name: "Borrowing a list" }),
    ).toBeVisible();
    if (width === 390) {
      await page.getByLabel("Choose topic").selectOption("maps");
    } else {
      await page.getByLabel("Search topics").fill("dict");
      await page.getByRole("link", { name: /Typed dictionaries/ }).click();
    }
    await expect(page.locator(".book-code").first()).toContainText("Ashwin");
    await page.getByText("Show answer").click();
    await expect(page.locator(".book-task details p")).toContainText("76");
    await page.getByRole("button", { name: "Mark complete" }).click();
    await page.reload();
    await expect(page.getByRole("button", { name: "Completed" })).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
    await page.getByRole("button", { name: "Open in Playground" }).click();
    await page.getByRole("button", { name: "Output", exact: true }).click();
    await expect(page.locator(".console > pre")).toHaveText("95");
    await expect(page.getByText(/Lesson · Typed dictionaries/)).toBeVisible();
  });
}

test("lesson links source lines, Fleck, memory and recorded output", async ({ page }) => {
  await page.goto("/#/learn/borrowing");
  const lesson = page.locator(".book");
  const linked = lesson.locator(".book-line[aria-current=true]");
  await expect(linked).toHaveCount(2);
  await expect(linked.first()).toHaveAttribute("data-line", "5");
  await expect(linked.last()).toHaveAttribute("data-line", "7");
  await expect(lesson.locator('canvas[aria-label="Fleck"]')).toHaveAttribute("data-clip", "teaching");
  await lesson.locator('[data-language="rust"] [data-line="2"]').click();
  await expect(linked.first()).toHaveAttribute("data-line", "2");
  await expect(lesson.locator(".lesson-explain")).toContainText("iter()");
  await lesson.getByRole("button", {name:"Memory", exact:true}).click();
  await expect(lesson.locator(".story")).toContainText("Before the call");
  await lesson.getByRole("button", {name:"Next step"}).click();
  await expect(lesson.locator(".story")).toContainText("Inside total()");
  await lesson.getByRole("button", {name:"Next step"}).click();
  await expect(lesson.locator(".story")).toContainText("result = 50");
  await lesson.getByRole("button", {name:"Recorded output"}).click();
  await expect(lesson.locator(".lesson-panel pre")).toHaveText("50\n[12, 18, 20]");
  await page.keyboard.press("Control+k");
  await expect(lesson.getByRole("searchbox")).toBeFocused();
});
