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

    // Fill in the login form
    await page.type(
      'input[name="txtUsername"]',
      process.env.LOGIN_USERNAME || ""
    );
    await page.type(
      'input[name="txtPassword"]',
      process.env.LOGIN_PASSWORD || ""
    );

    // Click the login button
    await page.click('input[name="btmLogin"]');

    // Wait for navigation after login
    await page.waitForNavigation({ waitUntil: "networkidle0" });
  }
}

export async function fillCode(code: string): Promise<string> {
  if (!page) {
    throw new Error("Browser not initialized");
  }

  try {
    // Wait for the code input field to be available
    await page.waitForSelector('input[placeholder="Mã nạp"]');

    // Clear any existing value and fill in the new code
    await page.$eval('input[placeholder="Mã nạp"]', (el: Element) => {
      const input = el as HTMLInputElement;
      input.value = "";
    });
    await page.type('input[placeholder="Mã nạp"]', code);

    // Click the search button
    await page.waitForSelector("#ContentPlaceHolder1_btmSearch");
    await Promise.all([
      page.waitForNavigation({ waitUntil: "networkidle0" }),
      page.click("#ContentPlaceHolder1_btmSearch"),
    ]);

    // Wait for and get the success message which contains the price
    await page.waitForSelector(".text-success");
    const successMessage = await page.$eval(".text-success", (el: Element) => {
      const text = el.textContent?.trim() || "";
      // Extract the price from the success message
      const priceMatch = text.match(/(\d+)/);
      return priceMatch ? priceMatch[1] : text;
    });

    // Find and get the table content
    const tableContent = await page.evaluate(() => {
      // Find th with text content "Mã nạp"
      const targetTh = Array.from(document.querySelectorAll("th")).find(
        (th) => th.textContent?.trim() === "Mã nạp"
      );

      if (!targetTh) return "Table not found";

      // Get parent table element
      const table = targetTh.closest("table");
      if (!table) return "Table not found";

      // Get all th tags in the same table and remove the first one
      const headers = Array.from(table.querySelectorAll("th"))
        .map((th) => th.textContent?.trim() || "")
        .slice(1); // Remove the first header

      // Find tbody in the same table and get first row's td elements
      const tbody = table.querySelector("tbody");
      if (!tbody) return "Table body not found";

      const firstRow = tbody.querySelector("tr");
      if (!firstRow) return "No data row found";

      const cells = Array.from(firstRow.querySelectorAll("td")).map(
        (td) => td.textContent?.trim() || ""
      );

      // Map headers to cells, starting from the second cell
      return headers
        .map((header, index) => `${header}: ${cells[index]}`)
        .join("\n");
    });

    return `\n${tableContent}`;
  } catch (error) {
    return `Error filling code: ${
      error instanceof Error ? error.message : "Unknown error"
    }`;
  }
}

export async function closeBrowser(): Promise<void> {
  if (browser) {
    await browser.close();
    browser = null;
    page = null;
  }
}
