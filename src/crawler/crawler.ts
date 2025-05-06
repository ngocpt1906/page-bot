import puppeteer, { Browser, Page } from "puppeteer";
import * as dotenv from "dotenv";

dotenv.config();

let browser: Browser | null = null;

export async function initializeBrowser(): Promise<Page | null> {
  return new Promise(async (resolve, reject) => {
    browser = await puppeteer.launch({
      headless: false,
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });
    if (!browser) return reject(new Error("Browser not initialized"));
    const page = await browser.newPage();

    // Set Facebook cookies from environment variables
    if (process.env.FACEBOOK_C_USER && process.env.FACEBOOK_XS) {
      await browser.setCookie(
        {
          name: "c_user",
          value: process.env.FACEBOOK_C_USER,
          domain: ".facebook.com",
          path: "/",
        },
        {
          name: "xs",
          value: process.env.FACEBOOK_XS,
          domain: ".facebook.com",
          path: "/",
        }
      );
    }
    resolve(page);
  });
}

export async function findAndClickElement(
  page: Page,
  selector: string
): Promise<void> {
  const element = await page.waitForSelector(selector, {
    timeout: 10000, // 10 seconds timeout
  });
  if (element) {
    await element.click();
    console.log("Clicked on the target element");
  }
}

export async function goToGroup(page: Page, groupId: string): Promise<void> {
  await page.goto(`https://www.facebook.com/groups/${groupId}`, {
    waitUntil: "networkidle0",
  });
}

export async function closeBrowser(): Promise<void> {
  if (browser) {
    await browser.close();
    browser = null;
  }
}
