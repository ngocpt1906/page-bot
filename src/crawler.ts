import puppeteer, { Browser, Page } from "puppeteer";
import * as dotenv from "dotenv";

dotenv.config();

let browser: Browser | null = null;
let page: Page | null = null;

export async function initializeBrowser(url: string): Promise<void> {
  if (!browser) {
    browser = await puppeteer.launch({
      headless: true,
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });
    page = await browser.newPage();

    // Navigate to the login page
    await page.goto(url, { waitUntil: "networkidle0" });

  }
}

export async function closeBrowser(): Promise<void> {
  if (browser) {
    await browser.close();
    browser = null;
    page = null;
  }
}
