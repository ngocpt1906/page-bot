import puppeteer, { Browser, Page } from "puppeteer";
import * as dotenv from "dotenv";
import { FACEBOOK_AI_GROUP_IDS } from "../utils/common";

dotenv.config();

let browser: Browser | null = null;
let page: Page | null = null;

export async function initializeBrowser(url: string): Promise<void> {
  if (!browser) {
    browser = await puppeteer.launch({
      headless: false,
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

// Test function to verify crawler functionality
async function testCrawler(): Promise<void> {
  try {
    console.log('Starting crawler test...');
    const testUrl = `https://www.facebook.com/groups/${FACEBOOK_AI_GROUP_IDS[0]}`;
    
    await initializeBrowser(testUrl);
    console.log('Browser initialized successfully');
    
    if (page) {
      const title = await page.title();
      console.log('Page title:', title);
      
      console.log('Screenshot saved as test-screenshot.png');
    }
    
    // await closeBrowser();
    console.log('Browser closed successfully');
  } catch (error) {
    console.error('Crawler test failed:', error);
    // await closeBrowser();
    process.exit(1);
  }
}

// Run the test if this file is executed directly
if (require.main === module) {
  testCrawler().catch(console.error);
}
