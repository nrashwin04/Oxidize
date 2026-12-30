import { test, expect } from "@playwright/test";
import records from "../src/verified.json" with { type: "json" };
import { readFile } from "node:fs/promises";
test("local file conversion, session draft and Rust download", async ({
  page,
}) => {
  await page.goto("/#/editor");
  const source = "height = 178.5\nprint(height)\n";
  await page.locator("#load-file").setInputFiles({
    name: "demo.py",
    mimeType: "text/plain",
    buffer: Buffer.from(source),
  });
  await page.getByRole("tab", { name: "Output", exact: true }).click();
  await expect(page.locator(".console > pre")).toHaveText("178.5");
  await page.reload();
  await page.getByRole("tab", { name: "Output", exact: true }).click();
  await expect(page.locator(".console > pre")).toHaveText("178.5");
  const save = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download Rust" }).click();
  const file = await save;
  expect(file.suggestedFilename()).toBe("main.rs");
  expect(await readFile(await file.path(), "utf8")).toContain(
    "let height: f64 = 178.5;",
  );
});
test("Wasm matches the locally compiled examples", async ({ page }) => {
  await page.goto("/#/editor");
  await expect(page.locator(".placeholder").first()).toBeVisible();
  for (const sample of records) {
    await page.goto("/#/editor/example/" + sample.id);
    await page.getByRole("tab", { name: "Output", exact: true }).click();
    await expect(page.locator(".console > pre")).toHaveText(sample.pythonOutput);
    await expect(page.getByText("Saved verification")).toBeVisible();
    await page.getByRole("tab", { name: "Explain" }).click();
  }
});
