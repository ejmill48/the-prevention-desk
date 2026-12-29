// Inc33 DOM evidence: served HTML vs post-hydration DOM chrome census.
import { writeFileSync } from "node:fs";
import { chromium } from "/home/hatch/workspace/batch21-item2-tools/node_modules/playwright-core/index.mjs";
const BASE = "http://127.0.0.1:3147";
const CHROME = "/home/hatch/workspace/batch20-item2-tools/browsers/chrome-headless-shell/linux-159.0.8154.112/chrome-headless-shell-linux64/chrome-headless-shell";
const browser = await chromium.launch({ executablePath: CHROME });
const out = {};
for (const path of ["/kids-corner/certificate", "/nonexistent-xyz", "/profession/wellbeing/guided-breathing", "/start-here/kids-corner/certificate"]) {
  const served = await (await fetch(BASE + path, { redirect: "manual" })).text();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  let errs = 0; page.on("pageerror", () => errs++);
  const r = await page.goto(BASE + path, { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForTimeout(2500);
  const dom = await page.evaluate(() => ({
    text: document.body.innerText.replace(/\s+/g, " ").slice(0, 400),
    navs: [...document.querySelectorAll("nav")].map(n => (n.getAttribute("aria-label") || n.className || "").slice(0, 60)),
    headerText: (document.querySelector("header")?.innerText || "").replace(/\s+/g, " ").slice(0, 300),
    footerText: (document.querySelector("footer")?.innerText || "").replace(/\s+/g, " ").slice(0, 300),
    buttons: [...document.querySelectorAll("button")].map(b => (b.getAttribute("aria-label") || b.innerText || "").replace(/\s+/g, " ").slice(0, 50)),
  }));
  out[path] = {
    servedStatus: r.status(), finalUrl: page.url().replace(BASE, ""), pageErrors: errs,
    servedHasCertifications: served.includes("CERTIFICATIONS"),
    servedHasAcademiesNav: /Academies/.test(served),
    servedBytes: served.length, dom,
  };
  console.log(path, JSON.stringify(out[path], null, 1).slice(0, 1400));
  await ctx.close();
}
await browser.close();
writeFileSync("/home/hatch/workspace/website-construction-2026-12-19/inc33-logs/dom-evidence.json", JSON.stringify(out, null, 2));
