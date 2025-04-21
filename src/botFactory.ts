import TelegramBot from "node-telegram-bot-api";
import { Message } from "node-telegram-bot-api";
import { handleStartCommand } from "./commands/start";
import { handlePostCommand, handleKeywords } from "./commands/post";

export function createPageBot(token: string): TelegramBot {
  const bot = new TelegramBot(token, { polling: true });

  // Register command handlers
  bot.onText(/\/start/, (msg) => handleStartCommand(msg, bot));
  bot.onText(/\/post/, (msg) => handlePostCommand(msg, bot));

  // Handle unknown commands and messages
  bot.on("message", (msg: Message) => {
    const chatId = msg.chat.id;
    if (msg.text?.startsWith("/")) {
      if (!msg.text?.startsWith("/start") && !msg.text?.startsWith("/post")) {
        bot.sendMessage(chatId, "Unknown command. Available commands: /start, /post");
      }
    } else {
      // Handle non-command messages (for keywords input)
      handleKeywords(msg, bot);
    }
  });

  return bot;
}
