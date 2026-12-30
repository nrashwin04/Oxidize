import { expect, test } from "@playwright/test";

test("light is the default and both theme choices survive reloads", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const toggle = page.locator(".theme-toggle");
  const start = page.locator(".welcome-start");
  await expect(toggle.locator(".pixel-sun")).toBeVisible();
  await expect(start).toHaveCSS("background-color", "rgb(50, 103, 148)");
  await toggle.press("Enter");
  await expect(toggle.locator(".pixel-moon")).toBeVisible();
  await page.reload();
  await expect(toggle.locator(".pixel-moon")).toBeVisible();
  await expect(toggle.locator(".pixel-moon")).toHaveAttribute(
    "shape-rendering",
    "crispEdges",
  );
  await expect(start).toHaveCSS("background-color", "rgb(255, 211, 67)");
  await toggle.press("Enter");

  await expect(toggle.locator(".pixel-sun")).toBeVisible();
  await expect(start).toHaveCSS("background-color", "rgb(50, 103, 148)");
  await expect(start.locator(".arrow-reveal-badge")).toHaveCSS(
    "background-color",
    "rgb(255, 211, 67)",
  );
  await start.click();
  await expect(page.locator(".theme-toggle + .share")).toBeVisible();
  await page.reload();
  await expect(toggle).toHaveAccessibleName("Switch to dark mode");
  for (const route of [
    "learn",
    "library",
    "learn/borrowing",
    "editor/example/borrowing",
  ]) {
    await page.goto("/#/" + route);
    await expect(toggle).toHaveCount(1);
    await expect(toggle).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  }
  const code = page.locator(".python .view-lines");
  await expect(code).toContainText("scores");
  await expect(page.locator(".python .monaco-editor").first()).toHaveCSS(
    "background-color",
    "rgb(246, 250, 255)",
  );
  await toggle.click();
  await expect(toggle.locator(".pixel-moon")).toBeVisible();
  await expect(code).toContainText("scores");
  await expect(page.locator(".python .monaco-editor").first()).toHaveCSS(
    "background-color",
    "rgb(18, 26, 38)",
  );
});

test("theme switch opens horizontally with the attached center band animation", async ({
  page,
}) => {
  await page.goto("/#/learn");
  await page.locator(".theme-toggle").click();
  await expect
    .poll(() =>
      page.evaluate(() =>
        document
          .getAnimations()
          .some(
            (animation) =>
              animation.effect instanceof KeyframeEffect &&
              animation.effect
                .getKeyframes()
                .some((frame) => String(frame.clipPath).includes("50%")),
          ),
      ),
    )
    .toBe(true);
  await expect(page.locator(".pixel-moon")).toBeVisible();
  await page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter((a) => a.effect?.getTiming().duration === 700)
        .map((a) => a.finished),
    ),
  );
  await page.locator(".theme-toggle").click();
  await expect(page.locator(".pixel-sun")).toBeVisible();
});

test.describe("touch controls", () => {
  test.use({ hasTouch: true, isMobile: true, reducedMotion: "reduce" });
  test("mobile toggle stays beside download with room for Share", async ({
    page,
  }) => {
    await page.goto("/#/editor/example/borrowing");
    for (const width of [320, 375, 390, 480, 481, 510, 540, 541, 760]) {
      await page.setViewportSize({ width, height: 844 });
      await expect(
        page.locator('[aria-label="Download options"] + .theme-toggle'),
      ).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      const controls = await page
        .locator("header button:visible,header .brand")
        .evaluateAll((items) =>
          items.map((el) => el.getBoundingClientRect().toJSON()),
        );
      expect(
        controls.every((b) => b.left >= 0 && b.right <= width),
        String(width),
      ).toBe(true);
    }
    await page.locator(".theme-toggle").tap();
    await expect(page.locator(".pixel-moon")).toBeVisible();
    await page.locator(".theme-toggle").tap();
    await expect(page.locator(".pixel-sun")).toBeVisible();
  });
});
