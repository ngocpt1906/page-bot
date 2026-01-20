import * as dotenv from "dotenv";
import { initializeBrowser, closeBrowser } from "./crawler/crawler";
import { createPageBot } from "./botFactory";

// Load environment variables
dotenv.config();

// Get bot token from environment variables
const botToken = process.env.BOT_TOKEN;

if (!botToken) {
  console.error("BOT_TOKEN is required");
  process.exit(1);
}

// Initialize browser on startup
initializeBrowser().catch((error) => {
  console.error("Failed to initialize browser:", error);
});

// Create bot instance
let bot = createPageBot(botToken);

// Handle bot startup
console.log(`Bot is running...`);

// Graceful shutdown
process.on("SIGINT", async () => {
  console.log(`Shutting down bot...`);
  await closeBrowser();
  bot.stopPolling();
  process.exit(0);
});
