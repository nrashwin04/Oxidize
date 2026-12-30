import { test, expect } from "@playwright/test";

test("Fleck fills the resized drawer evenly and returns after dragging", async ({
  page: p,
}) => {
  await p.goto("/#/editor/example/borrowing");
  await p.getByRole("tab", { name: "Explain", exact: true }).click();
  await expect(p.locator(".explanation")).toContainText("borrow");
  await expect.poll(async () =>
    (await p.getByRole("region", { name: "Playground drawer" }).boundingBox())!.height,
  ).toBe(225);
  const canvas = p.locator(".fleck-slot canvas");
  const initial = (await canvas.boundingBox())!;
  const handle = p.getByRole("separator", { name: "Resize lower panel" });
  for (let step = 0; step < 5; step++) await handle.press("ArrowUp");
  await expect.poll(async () => (await canvas.boundingBox())!.width)
    .toBe(initial.width + 135);
  for (const tab of ["Explain", "Memory", "Output"]) {
    await p.getByRole("tab", { name: tab, exact: true }).click();
    const home = (await canvas.boundingBox())!;
    expect(home.width).toBe(initial.width + 135);
    expect(home.height).toBe(home.width);
    const slot = (await p.locator(".fleck-slot").boundingBox())!;
    expect(home.x - slot.x).toBe(6);
    expect(home.y - slot.y).toBe(6);
    expect(slot.x + slot.width - home.x - home.width).toBe(6);
    expect(slot.y + slot.height - home.y - home.height).toBe(6);
    const copy = (await p.locator(
      { Explain: ".explanation", Memory: ".walk", Output: ".console" }[tab],
    ).boundingBox())!;
    const body = (await p.locator("#drawer-content").boundingBox())!;
    const gap = home.x - body.x;
    expect(home.y - body.y).toBe(gap);
    expect(body.y + body.height - 1 - home.y - home.height).toBe(gap);
    expect(copy.x - home.x - home.width).toBe(gap);
    expect(copy.y).toBeCloseTo(slot.y, 0);
    await p.screenshot({ path: "test-results/" + tab + "-sized.png" });
    const x = home.x + home.width / 2,
      y = home.y + home.height / 2;
    await p.mouse.move(x, y);
    await p.mouse.down();
    await p.mouse.move(x + 240, y - 260, { steps: 6 });
    await expect(canvas).toHaveAttribute("data-clip", "dragging");
    expect(Math.abs((await canvas.boundingBox())!.y - (home.y - 260))).toBeLessThan(1);
    await expect(canvas).not.toHaveAttribute("data-frame", "0");
    if (tab === "Explain")
      await p.screenshot({ path: "test-results/dragging.png" });
    await p.mouse.up();
    await expect(canvas).toHaveAttribute("data-clip", "landing");
    expect((await canvas.boundingBox())!.y).toBeCloseTo(home.y, 0);
    await expect(canvas).not.toHaveAttribute("data-clip", "landing");
  }
});

test("Fleck grows and stays centered on a phone", async ({ page: p }) => {
  await p.setViewportSize({ width: 390, height: 844 });
  await p.emulateMedia({ reducedMotion: "reduce" });
  await p.goto("/#/editor/example/borrowing");
  await p.getByRole("tab", { name: "Explain", exact: true }).click();
  const canvas = p.locator(".fleck-slot canvas");
  const initial = (await canvas.boundingBox())!;
  const handle = p.getByRole("separator", { name: "Resize lower panel" });
  for (let step = 0; step < 8; step++) await handle.press("ArrowUp");
  const larger = (await canvas.boundingBox())!;
  expect(larger.width).toBeGreaterThan(initial.width);
  expect(larger.height).toBe(larger.width);
  const body = p.locator("#drawer-content");
  await expect.poll(() => canvas.evaluate((el) => {
    const sprite = el.getBoundingClientRect();
    const panel = el.closest("#drawer-content")!.getBoundingClientRect();
    return sprite.y + sprite.height / 2 - panel.y - (panel.height - 1) / 2;
  })).toBeCloseTo(0, 0);
  expect(await body.evaluate(el => el.scrollWidth - el.clientWidth)).toBe(0);
});
