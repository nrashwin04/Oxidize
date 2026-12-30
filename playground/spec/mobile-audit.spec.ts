import { expect, test } from "@playwright/test";

test.use({ hasTouch: true, viewport: { width: 320, height: 844 }, reducedMotion: "reduce" });

test("phone toolbar fits an empty draft, a runnable file and an example", async ({ page }) => {
  for (const path of ["editor", "file", "editor/example/borrowing"]) {
    const run = page.locator(".toolbar .run");
    if (path === "file") {
      await page.locator("#load-file").setInputFiles({
        name: "scores.py",
        mimeType: "text/plain",
        buffer: Buffer.from("print(25)"),
      });
      await expect(run).toBeEnabled();
      await expect(page.getByRole("button", { name: "Download options" })).toBeVisible();
    } else {
      await page.goto("/#/" + path);
    }
    await expect(run).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    for (const width of [320, 340, 360, 379, 380, 390, 420, 421, 440, 481, 760]) {
      await page.setViewportSize({ width, height: 844 });
      const boxes = await page.locator(".toolbar button:visible, .toolbar a:visible, .actions button:visible").evaluateAll(nodes =>
        nodes.map(node => {
          const { left, right, height, width } = node.getBoundingClientRect();
          return { name: node.getAttribute("aria-label") || node.textContent, left, right, height, width };
        }));
      for (const box of boxes) {
        expect.soft(box.left >= 0 && box.right <= width && box.height >= 44 && box.width >= 44,
          path + " " + width + " " + JSON.stringify(box)).toBeTruthy();
      }
    }
    await page.setViewportSize({ width: 320, height: 844 });
  }
  await page.locator(".settings").tap();
  const gallery = page.locator(".gallery");
  const select = gallery.locator("select");
  await select.selectOption({ index: 5 });
  const replay = gallery.getByText("Replay");
  expect((await replay.boundingBox())!.x).toBeCloseTo((await select.boundingBox())!.x);
  await replay.tap();
  await page.keyboard.press("Escape");
});

for (const blockTab of [true, false]) {
  test("bookmark fallback with tab storage blocked=" + blockTab, async ({ page }) => {
    await page.addInitScript(block => {
      const write = Storage.prototype.setItem;
      Storage.prototype.setItem = function(key, value) {
        if (key === "oxidise.library.bookmarks" && (block || this === localStorage)) throw new Error("blocked");
        write.call(this, key, value);
      };
    }, blockTab);
    await page.goto("/#/library");
    const bookmark = page.getByRole("button", { name: "Bookmark Variables and types" });
    await bookmark.tap();
    await expect(page.locator(".bookmark-notice")).toContainText(blockTab ? "Reloading" : "close this tab");
    await page.getByText("Roadmap", { exact: true }).tap();
    await expect(page.locator(".route-stop")).toHaveCount(21);
    await page.getByText("Example library", { exact: true }).tap();
    await expect(bookmark).toHaveAttribute("aria-pressed", "true");
    await page.reload();
    await expect(bookmark).toHaveAttribute("aria-pressed", String(!blockTab));
  });
}

test("lesson arrows move both highlights on phones", async ({ page }) => {
  await page.goto("/#/learn/borrowing");
  const python = page.locator('[data-language="python"] .book-line[aria-current=true]').first();
  await expect(python).toHaveAttribute("data-line", "5");
  await page.getByLabel("Previous linked statement in main.py").tap();
  await expect(python).not.toHaveAttribute("data-line", "5");
  await page.getByLabel("Next linked statement in main.rs").tap();
  await expect(python).toHaveAttribute("data-line", "5");
  await expect(page.locator('[data-language="rust"] .book-line[aria-current=true]').first()).toHaveAttribute("data-line", "7");
});

for (const theme of ["light", "dark"]) {
  test(`lesson syntax keeps contrast on both backgrounds and selected lines in ${theme} mode`, async ({ page }) => {
    await page.addInitScript(value => localStorage.setItem("oxidise.theme", value), theme);
    await page.goto("/#/learn/borrowing");
    await page.getByLabel("Previous linked statement in main.py").waitFor();
    await page.locator('[data-language="python"] .book-line').first().tap();
    await expect(page.locator(".book-code")).toHaveCount(2);
    const ratios = await page.locator(".book-code").evaluateAll(panes => {
      function luminance(rgb: string) {
        const [r, g, b] = rgb.match(/\d+/g)!.map(n => {
          const v = Number(n) / 255;
          return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
        });
        return .2126 * r + .7152 * g + .0722 * b;
      }
      return panes.flatMap(pane => {
        const line = pane.querySelector(".book-line[aria-current=true]")!;
        const backgrounds = [pane, line].map(el => luminance(getComputedStyle(el).backgroundColor));
        return ["keyword", "comment", "number", "string", "function", "type", "identifier"].map(kind => {
          const token = document.createElement("span");
          token.className = "book-" + kind;
          line.append(token);
          const fg = luminance(getComputedStyle(token).color);
          token.remove();
          return Math.min(...backgrounds.map(bg => (Math.max(fg, bg) + .05) / (Math.min(fg, bg) + .05)));
        });
      });
    });
    expect(Math.min(...ratios)).toBeGreaterThanOrEqual(4.5);
  });
}

test("narrow roadmap captions and library previews fit without clipping", async ({ page }) => {
  for (const width of [320, 375, 440]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/#/learn");
    const captions = page.locator(".route-caption");
    await expect(captions).toHaveCount(21);
    await page.evaluate(() => document.fonts.ready);
    await expect.poll(() => captions.evaluateAll(nodes => nodes.every(node => {
      const range = document.createRange();
      return [...node.textContent!.matchAll(/\S+/g)].every(word => {
        range.setStart(node.firstChild!, word.index!);
        range.setEnd(node.firstChild!, word.index! + word[0].length);
        return range.getClientRects().length === 1;
      });
    }))).toBe(true);
    await page.goto("/#/library");
    await expect(page.locator(".example-card code").first()).toBeVisible();
    expect(await page.locator(".example-card code").evaluateAll(lines =>
      lines.filter(line => line.scrollWidth > line.clientWidth + 1).map(line => line.textContent))).toEqual([]);
  }
});
