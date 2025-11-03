import axios from "axios";
import * as cheerio from "cheerio";
import lighthouse from "lighthouse";
import chromeLauncher from "chrome-launcher";
import puppeteer from "puppeteer";
import { v4 as uuidv4 } from "uuid";
import fs from "fs/promises";
import path from "path";

// 🚀 Jalankan Chrome secara efisien
async function launchChrome() {
  const chromePath = puppeteer.executablePath();
  process.env.CHROME_PATH = chromePath;
  return await chromeLauncher.launch({
    chromePath,
    chromeFlags: [
      "--headless=new",
      "--no-sandbox",
      "--disable-gpu",
      "--disable-dev-shm-usage",
      "--single-process",
      "--no-zygote",
      "--disable-background-networking",
      "--disable-extensions",
      "--mute-audio",
    ],
  });
}

// ⚙️ Jalankan Lighthouse
async function runLighthouse(url) {
  const chrome = await launchChrome();
  const config = {
    extends: "lighthouse:default",
    settings: {
      onlyCategories: ["performance", "accessibility", "best-practices", "seo"],
      formFactor: "mobile",
      screenEmulation: {
        mobile: true,
        width: 360,
        height: 640,
        deviceScaleFactor: 2.625,
        disabled: false,
      },
    },
  };

  let result;
  try {
    result = await lighthouse(url, { port: chrome.port, output: "json", logLevel: "error" }, config);
  } catch (err) {
    console.error("⚠️ Lighthouse error:", err.message);
    result = { lhr: { categories: { performance: { score: 0 } } } };
  }

  await chrome.kill();
  return result.lhr;
}

// 📄 Ambil HTML dan analisis meta tags
async function fetchHtml(url) {
  try {
    const resp = await axios.get(url, { timeout: 20000 });
    return resp.data;
  } catch (err) {
    console.error("⚠️ Fetch error:", err.message);
    return "<html></html>";
  }
}

// 🔍 Analisis struktur halaman
function analyzeOnPage(html) {
  const $ = cheerio.load(html);
  const title = $("title").text() || "-";
  const metaDesc = $('meta[name="description"]').attr("content") || "-";
  const h1s = $("h1").toArray().map((el) => $(el).text().trim());
  const images = $("img").toArray().map((img) => ({
    src: $(img).attr("src"),
    alt: $(img).attr("alt") || null,
  }));
  const hasCanonical = !!$('link[rel="canonical"]').attr("href");
  const lang = $("html").attr("lang") || null;

  return { title, metaDesc, h1s, images, hasCanonical, lang };
}

// 📸 Ambil screenshot desktop & mobile
async function takeScreenshots(url, id) {
  const browser = await puppeteer.launch({
    headless: "new",
    args: [
      "--no-sandbox",
      "--disable-gpu",
      "--disable-dev-shm-usage",
      "--single-process",
      "--no-zygote",
      "--mute-audio",
    ],
  });

  const page = await browser.newPage();
  await page.setDefaultNavigationTimeout(60000);
  await page.setViewport({ width: 1366, height: 768 });

  console.log("🖥️ Taking desktop screenshot...");
  await page.goto(url, { waitUntil: "domcontentloaded" });
  const desktopPath = path.join("reports", `${id}_desktop.jpg`);
  await page.screenshot({ path: desktopPath, fullPage: false, type: "jpeg", quality: 80 });

  console.log("📱 Taking mobile screenshot...");
  await page.setUserAgent(
    "Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1"
  );
  await page.setViewport({ width: 375, height: 812, isMobile: true, deviceScaleFactor: 3 });
  await page.goto(url, { waitUntil: "domcontentloaded" });
  const mobilePath = path.join("reports", `${id}_mobile.jpg`);
  await page.screenshot({ path: mobilePath, fullPage: false, type: "jpeg", quality: 80 });

  await browser.close();

  return { desktopPath, mobilePath };
}

// 🧩 Ekstrak detail audit dari setiap kategori
function extractCategoryDetails(lhr, categoryKey) {
  const category = lhr.categories[categoryKey];
  if (!category) return [];

  return Object.entries(lhr.audits)
    .filter(([id, audit]) => audit && audit.score !== null && audit.score !== undefined && category.auditRefs?.some(ref => ref.id === id))
    .map(([id, audit]) => ({
      id,
      title: audit.title,
      description: audit.description || "",
      score: audit.score,
      displayValue: audit.displayValue || "-",
    }));
}



// 🚀 Jalankan seluruh audit
export async function runAudit(url) {
  const id = uuidv4();
  console.log(`🚀 Starting audit for ${url}`);

  const html = await fetchHtml(url);
  const onpage = analyzeOnPage(html);

  console.log("⚙️ Running Lighthouse...");
  const lhr = await runLighthouse(url);
  // console.log(JSON.stringify(lhr.categories, null, 2));

  console.log("📸 Capturing screenshots...");
  const screenshots = await takeScreenshots(url, id);

  // 🔍 Detail Performance metrics
  const perf = lhr.audits;
  const perfDetails = {
    fcp: perf["first-contentful-paint"]?.displayValue || "-",
    lcp: perf["largest-contentful-paint"]?.displayValue || "-",
    si: perf["speed-index"]?.displayValue || "-",
    tti: perf["interactive"]?.displayValue || "-",
    tbt: perf["total-blocking-time"]?.displayValue || "-",
    cls: perf["cumulative-layout-shift"]?.displayValue || "-",
  };

  // 📊 Detail semua kategori
  const performanceDetails = extractCategoryDetails(lhr, "performance");
  const accessibilityDetails = extractCategoryDetails(lhr, "accessibility");
  const bestPracticesDetails = extractCategoryDetails(lhr, "best-practices");
  const seoDetails = extractCategoryDetails(lhr, "seo");

  console.log("✅ Audit completed.");
  return {
    id,
    url,
    onpage,
    lighthouseMobile: {
      performance: lhr.categories.performance?.score || 0,
      accessibility: lhr.categories.accessibility?.score || 0,
      bestPractices: lhr.categories["best-practices"]?.score || 0,
      seo: lhr.categories.seo?.score || 0,
      metrics: perfDetails,
      details: {
        performance: performanceDetails,
        accessibility: accessibilityDetails,
        bestPractices: bestPracticesDetails,
        seo: seoDetails,
      },
    },
    screenshots,
  };
}
