import * as dotenv from "dotenv";
import express from "express";
import { initializeBrowser, closeBrowser } from "./crawler/crawler";
import { initializeMongoDB, closeMongoDB } from "./services/mongoHandler";
import { createPageBot } from "./botFactory";

// Load environment variables
dotenv.config();

// Initialize Express app
const app = express();
app.use(express.json());

// Get bot type and token from environment variables
const botToken = process.env.BOT_TOKEN;

// Initialize services on startup
const url = "https://facebook.com";
Promise.all([initializeBrowser(url), initializeMongoDB()]).catch((error) => {
  console.error("Failed to initialize services:", error);
});

// Create bot instance based on type
let bot = createPageBot(botToken!);

// Handle bot startup
console.log(`bot is running...`);

// Graceful shutdown
process.on("SIGINT", async () => {
  console.log(`Shutting down bot...`);
  await Promise.all([closeBrowser(), closeMongoDB()]);
  bot.stopPolling();
  process.exit(0);
});
