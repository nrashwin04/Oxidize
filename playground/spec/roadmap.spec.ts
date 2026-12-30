import { test, expect } from "@playwright/test";
import { chapters } from "../src/ui/chapters";
test("Old progress cannot skip the standalone guessing game", async ({
  page,
}) => {
  await page.goto("/#/learn");
  await page.evaluate(() => {
    localStorage.setItem(
      "oxidise.completed",
      JSON.stringify(["hello", "shadow", "numbers", "arithmetic", "division"]),
    );
    localStorage.setItem("oxidise.roadmap.confirmed.v2", "[1,2]");
    sessionStorage.setItem("oxidise.roadmap.selected", "3");
  });
  await page.reload();
  await expect(page.locator(".route-stop")).toHaveCount(21);
  await expect(page.getByRole("link", { name: "Appendix" })).toHaveAttribute(
    "href",
    /appendix-00.html$/,
  );
  for (const section of ["Installation", "Hello, Cargo!"]) {
    await page.getByRole("button", { name: "Continue chapter" }).click();
    await expect(
      page.getByRole("heading", { name: section, exact: true }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Mark complete" }).click();
    await page.getByRole("link", { name: "Back to roadmap" }).click();
  }
  await page.getByRole("button", { name: "Complete chapter" }).click();
  await expect(
    page.locator(".route-stop[aria-current=step]"),
  ).toHaveAccessibleName("Chapter 2, Programming a Guessing Game");
  await page.getByRole("button", { name: "Start chapter" }).click();
  await expect(
    page.getByRole("heading", { name: "Programming a Guessing Game" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Mark complete" }).click();
  await page.getByRole("link", { name: "Back to roadmap" }).click();
  await page.getByRole("button", { name: "Complete chapter" }).click();
  await expect(
    page.locator(".route-stop[aria-current=step]"),
  ).toHaveAccessibleName("Chapter 3, Common Programming Concepts");
});
for (const width of [390, 1440])
  test("one confirmation walks from Chapter 4 to Chapter 7 at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.addInitScript((readySections) => {
      localStorage.setItem("oxidise.book.sections.v1", JSON.stringify(readySections));
      if (!localStorage.getItem("oxidise.book.confirmed.v1")) {
        localStorage.setItem("oxidise.book.confirmed.v1", "[1,2,3]");
      }
    }, chapters.filter((chapter) => chapter.number <= 6 || chapter.number === 8)
      .flatMap((chapter) => chapter.lessons.map((lesson) => lesson.id)));
    await page.goto("/#/learn/" + chapters[5].lessons[0].id);
    await page.getByRole("link", { name: "Back to roadmap" }).click();
    const current = page.locator(".route-stop[aria-current=step]");
    const fleck = page.locator(".route-fleck");
    await expect(current).toHaveAccessibleName(/^Chapter 4,/);
    await expect(fleck).toHaveClass(/standing/);
    const start = await fleck.evaluate((sprite: HTMLElement) => sprite.style.transform);
    await page.getByRole("button", { name: "Complete chapter" }).click();
    await expect(current).toHaveAccessibleName(/^Chapter 7,/);
    await expect(fleck).not.toHaveClass(/standing/);
    await expect.poll(() => fleck.evaluate((sprite: HTMLElement) => sprite.style.transform))
      .not.toBe(start);
    await expect(page.getByRole("progressbar", { name: "Chapter progress" })).toHaveAttribute("value", "6");
    await expect(page.locator(".route-stop .map-check")).toHaveCount(6);
    await expect(fleck).toHaveClass(/standing/, { timeout: 5500 });
    await expect(fleck).toBeInViewport();
    const node = (await current.boundingBox())!;
    const sprite = (await fleck.boundingBox())!;
    expect(Math.abs(node.x + node.width / 2 - sprite.x - sprite.width / 2)).toBeLessThan(2);
    await page.reload();
    await expect(current).toHaveAccessibleName(/^Chapter 7,/);
    await expect(page.getByRole("progressbar", { name: "Chapter progress" })).toHaveAttribute("value", "6");
  });

for (const width of [390, 1440])
  test("Fleck walks and restores all nodes at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.addInitScript(
      (items) => {
        localStorage.setItem(
          "oxidise.book.sections.v1",
          JSON.stringify(items.map((l) => l.id)),
        );
        localStorage.setItem(
          "oxidise.book.confirmed.v1",
          JSON.stringify(Array.from({ length: 19 }, (_, i) => i + 1)),
        );
      },
      chapters.flatMap((c) => c.lessons),
    );
    await page.goto("/#/learn");
    const button = page.getByRole("button", { name: "Complete chapter" });
    await button.click();
    await expect(page.locator(".route-fleck:not(.standing)")).toBeVisible();
    await expect(page.locator(".route-fleck.standing")).toBeVisible();
    await expect(page.getByText("Roadmap mastered")).toBeVisible();
    await expect(page.locator(".map-disc.steel")).toHaveCount(21);
    await expect(page.locator(".old-track")).toHaveCount(0);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
  });
