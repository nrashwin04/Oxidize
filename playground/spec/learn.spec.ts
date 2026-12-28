import { test, expect } from "@playwright/test";

for (const width of [390, 1440]) {
  test(`reading theme persists across learning pages at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/#/learn");
    const toggle = page.getByRole("button", { name: "Light reading mode" });
    const gallery = page.locator(".learn-gallery");
    const darkBackground = await gallery.evaluate(el => getComputedStyle(el).backgroundColor);
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
    await toggle.focus();
    await page.keyboard.press("Space");
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    await expect(gallery).toHaveCSS("color-scheme", "light");
    await expect(gallery).not.toHaveCSS("background-color", darkBackground);
    await page.getByRole("button", { name: "Example library" }).click();
    await expect(gallery).toHaveCSS("color-scheme", "light");
    await page.goto("/#/learn/borrowing");
    await page.reload();
    await expect(page.locator(".book-code").first()).toHaveCSS("color-scheme", "light");
    await page.getByRole("button", { name: "Open in editor" }).click();
    await expect(toggle).toHaveCount(0);
    await expect(page.locator(".workspace")).toHaveCSS("color-scheme", "dark");
    await page.goBack();
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    await toggle.click();
    await page.reload();
    await expect(page.locator(".book")).toHaveCSS("color-scheme", "dark");
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
  });
}

for (const route of ["learn", "library"]) {
  for (const width of [390, 1440]) {
    test(`card browsing works on ${route} at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(`/#/${route}`);
      const rail = page.locator(".traveler-rail");
      await expect(rail).toBeVisible();
      await expect(page.locator(".learn-gallery canvas")).toHaveCount(0);
      await expect(page.getByRole("button", { name: "Previous card" })).toBeEnabled();
      await page.getByRole("button", { name: "Next card" }).click();
      await expect(page.locator('.traveler-card[data-active="true"] h2')).toHaveText(
        route === "learn" ? "Variables and shadowing" : "arguments",
      );
      await rail.focus();
      await page.keyboard.press("ArrowLeft");
      await expect(page.locator('.traveler-card[data-active="true"] h2')).toHaveText(
        route === "learn" ? "Your first Rust program" : "Borrowing a list",
      );
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      await page.locator('.traveler-card[data-active="true"] a').click();
      await expect(page).toHaveURL(route === "learn" ? /#\/learn\/hello$/ : /#\/editor\/example\/borrowing$/);
    });
  }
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

test("landing button badges expand and icons center on hover", async ({ page }) => {
  await page.goto("/");
  for (const button of [page.getByRole("button", { name: "Start coding" }), page.getByRole("link", { name: "Learn Rust" })]) {
    await button.hover();
    await page.waitForTimeout(450);
    const icon = (await button.locator(".arrow-reveal-icon").boundingBox())!;
    const bounds = (await button.boundingBox())!;
    expect(Math.abs(icon.x + icon.width / 2 - bounds.x - bounds.width / 2)).toBeLessThan(2);
    const badge = (await button.locator(".arrow-reveal-badge").boundingBox())!;
    expect(badge.width).toBeGreaterThan(bounds.width);
    await expect(button).toHaveCSS("box-shadow", "none");
  }
});

test("wheel scroll travels between cards", async ({ page }) => {
  await page.goto("/#/learn");
  const rail = page.locator(".traveler-rail");
  await rail.hover();
  await page.mouse.wheel(0, 500);
  await expect(page.locator('.traveler-card[data-active="true"] h2')).toHaveText("Variables and shadowing");
  await page.mouse.wheel(0, -500);
  await expect(page.locator('.traveler-card[data-active="true"] h2')).toHaveText("Your first Rust program");
});

test("carousel side cards select and the entire center card opens", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#/learn");
  const side = page.locator('.traveler-card[data-position="right"]');
  await expect(side).toBeVisible();
  const box = (await side.boundingBox())!;
  const rail = (await page.locator(".traveler-rail").boundingBox())!;
  await page.mouse.click(Math.min(box.x + box.width, rail.x + rail.width) - 8, box.y + box.height / 2);
  await expect(page.locator('.traveler-card[data-active="true"] h2')).toHaveText("Variables and shadowing");
  const center = (await page.locator('.traveler-card[data-active="true"]').boundingBox())!;
  await page.mouse.click(center.x + center.width / 2, center.y + center.height / 2);
  await expect(page).toHaveURL(/#\/learn\/shadow$/);
});

test("landing glyphs react to hover without switching words or adding a shadow", async ({ page }) => {
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "Switch to .py to .rs transpiler" });
  const canvas = trigger.locator("canvas");
  await expect.poll(() => canvas.evaluate((el: HTMLCanvasElement) => el.width)).toBeGreaterThan(100);
  const pixels = () => canvas.evaluate((el: HTMLCanvasElement) => el.toDataURL());
  const before = await pixels();
  const box = (await trigger.boundingBox())!;
  await page.mouse.move(box.x + box.width * .5, box.y + box.height * .5);
  await expect.poll(pixels).not.toBe(before);
  await expect(trigger).toHaveAttribute("data-word", "brand");
  await expect(trigger).toHaveCSS("box-shadow", "none");
  await expect(trigger).toHaveCSS("border-top-width", "0px");
  await page.mouse.move(0, 0);
  await expect.poll(pixels).toBe(before);
});

test("landing words stay centered with room around the glyphs", async ({ page }) => {
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "Switch to .py to .rs transpiler" });
  const canvas = trigger.locator("canvas");
  await expect.poll(() => canvas.evaluate((el: HTMLCanvasElement) => el.width)).toBeGreaterThan(100);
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
  await expect.poll(async () => (await bounds()).height).toBeGreaterThan(0.2);
  const brand = await bounds();
  expect(Math.abs(brand.x - .5)).toBeLessThan(.04);
  expect(Math.abs(brand.y - .5)).toBeLessThan(.06);
  await expect(page.getByText("Click to switch")).toHaveCount(0);
  await trigger.click();
  await page.mouse.move(0, 0);
  await page.waitForTimeout(4500);
  const description = await bounds();
  expect(Math.abs(description.x - .5)).toBeLessThan(.04);
  expect(Math.abs(description.y - .5)).toBeLessThan(.06);
  expect(description.height).toBeLessThan(.95);
  await page.screenshot({ path: "test-results/landing-description.png" });
});

test("translation guide fits without moving the landing controls", async ({ page }) => {
  for (const [width, height] of [[320, 568], [390, 844], [1366, 768], [1440, 900], [844, 390]]) {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    const glyph = page.locator(".glyph-trigger");
    const before = (await glyph.boundingBox())!;
    await page.getByText("How translation works").click();
    await expect(page.locator(".translation-stages li")).toHaveCount(6);
    const after = (await glyph.boundingBox())!;
    expect(Math.abs(after.y - before.y)).toBeLessThan(2);
    await expect(page.getByText("Linked result")).toBeInViewport();
    const overflow = await page.locator(".welcome").evaluate(el => el.scrollHeight - el.clientHeight);
    expect(overflow).toBeLessThanOrEqual(1);
  }
});

test("landing morph switches on click and opens the editor", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "OXIDISE, .py to .rs transpiler" })).toBeAttached();
  await expect(page.locator("header")).toHaveCount(0);
  const canvas = page.locator(".glyph-trigger canvas");
  await expect(canvas).toBeVisible();
  await expect.poll(() => canvas.evaluate((el: HTMLCanvasElement) => el.width)).toBeGreaterThan(100);
  const canvasBox = (await canvas.boundingBox())!;
  const triggerBox = (await page.locator(".glyph-trigger").boundingBox())!;
  expect(canvasBox.width).toBeCloseTo(triggerBox.width, 0);
  expect(canvasBox.height).toBeCloseTo(triggerBox.height, 0);
  await expect(page.locator(".glyph-trigger")).toHaveCSS("border-top-width", "0px");
  const pixels = () => canvas.evaluate((el: HTMLCanvasElement) => el.toDataURL());
  const python = await pixels();
  await page.waitForTimeout(1600);
  expect(await pixels()).toBe(python);
  await page.screenshot({ path: "test-results/landing-glyph.png" });
  await page.getByRole("button", { name: "Switch to .py to .rs transpiler" }).click();
  await expect(page.getByRole("button", { name: "Switch to OXIDISE" })).toBeVisible();
  await expect.poll(pixels).not.toBe(python);
  await page.getByRole("button", { name: "Switch to OXIDISE" }).click();
  await expect(page.getByRole("button", { name: "Switch to .py to .rs transpiler" })).toBeVisible();
  await page.getByText("How translation works").click();
  await expect(page.getByText("Infer types and track ownership and borrowing.")).toBeVisible();
  await page.getByRole("button", { name: "Start coding" }).click();
  await expect(page.locator("header")).toBeVisible();
  await expect(page.locator(".placeholder").first()).toBeVisible();
  await expect(page).toHaveURL(/#\/editor$/);
});

for (const width of [320, 390, 1440]) {
  test("landing reduced motion and centered actions " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await expect(page.locator(".python-word")).toHaveText("OXIDISE");
    await page.getByRole("button", { name: "Switch to .py to .rs transpiler" }).click();
    await expect(page.locator(".rust-word")).toHaveText(".py to .rs Transpiler");
    await expect(page.locator(".glyph-trigger canvas")).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await page.getByRole("link", { name: "Learn Rust" }).click();
    await expect(page).toHaveURL(/#\/learn$/);
  });
}

test("library cards open the IDE and only link existing topics", async ({ page }) => {
  await page.goto("/#/library");
  await page.getByRole("button", { name: "Grid", exact: true }).click();
  await page.getByRole("link", { name: /Borrowing a list/ }).click();
  await expect(page).toHaveURL(/#\/editor\/example\/borrowing$/);
  await expect(page.locator(".python .view-lines")).toContainText("total");
  await page.getByRole("link", { name: "Related topics" }).click();
  await expect(page.getByRole("heading", { name: "Borrowing a list" })).toBeVisible();
  await page.goto("/#/library");
  await page.getByRole("button", { name: "Grid", exact: true }).click();
  await page.getByRole("link", { name: /Recorded example sets/i }).click();
  await expect(page.locator(".python .view-lines")).toContainText("frozenset");
  await expect(page.getByRole("link", { name: "Related topics" })).toHaveCount(0);
  await page.getByRole("button", { name: "Test cases" }).click();
  await expect(page.getByText("Outputs match")).toBeVisible();
});

for (const width of [390, 1440]) {
  test("topic gallery layout and sidebar " + width, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/#/editor");
    await expect(page.locator(".placeholder").first()).toBeVisible();
    if (width === 390) await page.getByRole("button", { name: "Open menu" }).click();
    await page.getByRole("button", { name: "Learn Rust" }).click();
    await page.getByRole("button", { name: "Grid", exact: true }).click();
    const grid = page.locator(".topic-grid");
    await expect(grid).toBeVisible();
    const cards = grid.locator(".topic-card");
    const first = (await cards.nth(0).boundingBox())!;
    const second = (await cards.nth(1).boundingBox())!;
    const third = (await cards.nth(2).boundingBox())!;
    expect(first.y).toBe(second.y);
    expect(third.y === first.y).toBe(width !== 390);
    const last = (await cards.last().boundingBox())!;
    const bounds = (await grid.boundingBox())!;
    expect(Math.abs(last.x + last.width / 2 - bounds.x - bounds.width / 2)).toBeLessThan(2);
    const tab = page.getByRole("button", { name: "Topics", exact: true });
    expect(await tab.evaluate(el => getComputedStyle(el, "::after").content)).toBe("none");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await page.getByRole("link", { name: /Borrowing a list/ }).click();
    if (width !== 390) {
      await page.getByRole("button", { name: "Collapse sidebar" }).click();
      await expect(page.getByRole("button", { name: "Expand sidebar" })).toBeVisible();
      await page.getByRole("button", { name: "Expand sidebar" }).click();
      await expect(page.getByRole("button", { name: "Practice", exact: true })).toBeVisible();
    }
  });
}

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
    await page.getByRole("button", { name: "Open in editor" }).click();
    await expect(page.locator(".output pre")).toHaveText("95");
    await expect(page.getByText(/Lesson · Typed dictionaries/)).toBeVisible();
  });
}
