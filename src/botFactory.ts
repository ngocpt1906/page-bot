import TelegramBot from "node-telegram-bot-api";
import { Message } from "node-telegram-bot-api";
import { handleStartCommand } from "./commands/start";

export function createPageBot(token: string): TelegramBot {
  const bot = new TelegramBot(token, { polling: true });

  // Register command handlers
  bot.onText(/\/start/, (msg) => handleStartCommand(msg, bot));

  // Handle unknown commands
  bot.on("message", (msg: Message) => {
    const chatId = msg.chat.id;
    if (msg.text?.startsWith("/") && !msg.text?.startsWith("/start")) {
      bot.sendMessage(chatId, "Unknown command. Available commands: /start");
    }
  });

  return bot;
}
