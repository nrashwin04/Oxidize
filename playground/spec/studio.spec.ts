import { test, expect, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { unzipSync, strFromU8 } from "fflate";
const btn = (p: Page, name: string) =>
  p.getByRole("button", { name, exact: true });
const tab = (p: Page, name: string) => p.getByRole("tab", { name, exact: true });
const valid =
  "scores = [12, 18, 20]\ntotal = 0\n\nfor score in scores:\n    total += score\n\nprint(total)";
const broken = valid.replace("scores:", "scores");
async function put(p: Page, source: string) {
  await p.locator(".python .view-lines").click({ position: { x: 15, y: 10 } });
  await p.keyboard.press("Control+a");
  await p.evaluate((text) => navigator.clipboard.writeText(text), source);
  await p.keyboard.press("Control+v");
}
async function expectPrediction(p: Page, text: string) {
  await tab(p, "Output").click();
  await expect(p.locator(".console > pre")).toHaveText(text);
  await tab(p, "Explain").click();
}
test("empty playground, Error Lens, repairs, undo, learn and draft isolation", async ({
  page: p,
}) => {
  p.on("pageerror", (e) => console.log("Page error", e.message));
  await p.goto("/#/editor");
  await expect(btn(p, "Open bottom drawer")).toBeVisible();
  await expect(btn(p, "Test cases")).toHaveCount(0);
  await expect(p.locator(".placeholder").first()).toBeVisible();
  await put(p, valid);
  await expectPrediction(p, "50");
  await put(p, broken);
  await expect(p.locator(".inline-issue")).toContainText("Missing colon");
  await expect(p.locator(".location-error")).toContainText("Line 4");
  await expect(p.getByText("Last valid Rust")).toBeVisible();
  await expect(btn(p, "Copy")).toBeDisabled();
  const fixBox = await btn(p, "Fix").boundingBox();
  const labelBox = await p.locator(".inline-issue span").boundingBox();
  expect(
    Math.abs(
      fixBox!.y + fixBox!.height / 2 - labelBox!.y - labelBox!.height / 2,
    ),
  ).toBeLessThan(2);
  await p.screenshot({ path: "test-results/lens.png" });
  await btn(p, "Fix").click();
  await expect(p.locator(".inline-issue")).toHaveCount(0);
  await p.keyboard.press("Control+z");
  await expect(p.locator(".inline-issue")).toBeVisible();
  const lens = p.getByRole("switch", { name: "Error Lens" });
  await lens.click();
  await expect(p.locator(".inline-issue")).toHaveCount(0);
  await btn(p, "Apply fix").click();
  await expectPrediction(p, "50");
  await lens.click();
  await put(p, 'print("hello"');
  await expect(p.locator(".inline-issue")).toContainText("Missing )");
  await p.keyboard.press("Control+.");
  await expectPrediction(p, "hello");
  await btn(p, "Learn Rust").click();
  await p.getByRole("button",{name:/Chapter 4, Understanding Ownership/}).click();

  await p.getByRole("link", { name: /References and Borrowing/ }).click();
  await btn(p,"Open in Playground").click();
  await tab(p, "Output").click();
  await expect(p.getByText("Saved verification")).toBeVisible();
  await btn(p, "Playground").click();
  await expectPrediction(p, "hello");
  const ready = p.waitForEvent("download");
  await btn(p, "Download Cargo project").click();
  const zip = unzipSync(await readFile(await (await ready).path()));
  expect(strFromU8(zip["oxidize_demo/src/main.rs"])).toContain("hello");
  expect(strFromU8(zip["oxidize_demo/Cargo.toml"])).toContain("[package]");
});
test("runs edited Python and compiled Rust in the browser with stdin", async ({
  page: p,
}) => {
  p.on("pageerror", (e) => console.log("Page error", e.message));
  await p.goto("/#/editor");
  await put(p, valid.replace("20", "25"));
  await expectPrediction(p, "55");
  await btn(p, "Close bottom drawer").click();
  await btn(p, "Run").click();
  await expect(tab(p, "Output")).toHaveAttribute("aria-selected", "true");
  await expect(p.getByRole("tabpanel", { name: "Output" })).toBeVisible();
  await expect(p.locator(".streams strong")).not.toContainText(
    "Starting Python",
    { timeout: 30000 },
  );
  await expect(p.locator(".streams strong")).toHaveText(
    /Outputs match|Run incomplete|Execution failed/,
    { timeout: 30000 },
  );

  await p.screenshot({ path: "test-results/console.png" });
  await expect(p.locator(".streams strong")).toHaveText("Outputs match");
  await expect(p.locator(".streams section pre")).toHaveText(["55"]);
  await expect.poll(async () => (await p.locator(".drawer").boundingBox())!.height).toBe(225);
  await put(p, "age = int(input())\nprint(age + 1)");
  await expect(p.getByRole("textbox", { name: "Input 1", exact: true })).toHaveCount(0);
  await expect(btn(p, "Run")).toBeEnabled();
  await btn(p, "Run").click();
  const age = p.getByRole("textbox", { name: "Input 1", exact: true });
  await expect(age).toBeFocused();
  await age.fill("22");
  await age.press("Enter");
  await expect(p.locator(".streams strong")).toHaveText("Outputs match", {
    timeout: 20000,
  });
  await expect(p.locator(".streams section pre")).toHaveText("22\n23");
});
test("groups consecutive inputs and asks again after displaying output", async ({ page: p }) => {
  await p.setViewportSize({ width: 390, height: 844 });
  await p.goto("/#/editor");
  await put(p, [
    'first = input("First name: ")',
    'last = input("Last name: ")',
    'print("Hello", first, last)',
    'city = input("City: ")',
    'print("From", city)',
  ].join("\n"));
  await expect(btn(p, "Run")).toBeEnabled();
  await btn(p, "Run").click();
  const first = p.getByRole("textbox", { name: "First name:" });
  const last = p.getByRole("textbox", { name: "Last name:" });
  const city = p.getByRole("textbox", { name: "City:" });
  await expect(first).toBeFocused();
  await expect(first).toHaveAttribute("placeholder", "First name: ");
  await expect(last).toBeVisible();
  await expect(city).toHaveCount(0);
  expect(await p.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await first.fill("Ada");
  await last.fill("Lovelace");
  await last.press("Enter");
  await expect(city).toBeFocused();
  await expect(p.locator(".streams pre")).toContainText("Hello Ada Lovelace");
  await city.fill("London");
  await city.press("Enter");
  await expect(p.locator(".streams strong")).toHaveText("Outputs match");
  await expect(p.locator(".streams section pre")).toHaveText(
    "First name: Ada\nLast name: Lovelace\nHello Ada Lovelace\nCity: London\nFrom London",
  );
  await btn(p, "Run").click();
  await expect(first).toBeFocused();
  await btn(p, "Stop").click();
  await expect(first).toHaveCount(0);
  await expect(p.locator(".streams .failure")).toHaveText("Execution stopped.");
});
test("lens wraps on a phone", async ({ page: p }) => {
  await p.setViewportSize({ width: 390, height: 844 });
  await p.goto("/#/editor");
  await put(p, broken);
  await expect(btn(p, "Fix")).toBeVisible();
  await p.screenshot({ path: "test-results/phone-lens.png" });
  expect(await p.evaluate(() => document.documentElement.scrollWidth)).toBe(
    390,
  );
  await tab(p, "Explain").click();
  await btn(p, "Apply fix").click();
  await expectPrediction(p, "50");
});
test("Run reports limits and resets output after an edit", async ({
  page: p,
}) => {
  await p.goto("/#/editor");
  await put(p, 'while True:\n    print("sample")');
  await expect(btn(p, "Run")).toBeEnabled();
  await btn(p, "Run").click();
  await expect(p.locator(".streams strong")).toHaveText("Execution failed", {
    timeout: 30000,
  });
  await expect(p.locator(".streams .failure")).toHaveCount(2);
  await put(p, "print(42)");
  await expect(p.locator(".streams strong")).toHaveText("Predicted output");
  await expect(p.getByText("Outputs match")).toHaveCount(0);
});
test("long lines get their own hint row and unsupported code has no automatic edit", async ({
  page: p,
}) => {
  await p.goto("/#/editor");
  await put(
    p,
    "if " +
      "9".repeat(14) +
      " < " +
      "3".repeat(16) +
      " and True and True and True and True\n    print(1)",
  );
  await expect(p.locator(".wrapped-lens .inline-issue")).toBeVisible();
  await p.screenshot({path:"test-results/long.png"})
  await btn(p, "Fix").click({timeout:4000});
  await expect(p.locator(".inline-issue")).toHaveCount(0);
  await put(p, "import os");
  await expect(p.locator(".inline-issue")).toContainText("Unsupported code");
  await expect(btn(p, "Apply fix")).toHaveCount(0);
});
