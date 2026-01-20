import TelegramBot from "node-telegram-bot-api";
import { Message } from "node-telegram-bot-api";
import { handleStartCommand } from "./commands/start";
import { handlePostCommand, handleMessage } from "./commands/post";

export function createPageBot(token: string): TelegramBot {
  const bot = new TelegramBot(token, { polling: true });

  // Register command handlers
  bot.onText(/\/start/, (msg) => handleStartCommand(msg, bot));
  bot.onText(/\/post/, (msg) => handlePostCommand(msg, bot));

  // Handle messages
  bot.on("message", (msg: Message) => {
    // Skip command messages
    if (msg.text?.startsWith("/")) {
      if (!msg.text?.startsWith("/start") && !msg.text?.startsWith("/post") && !msg.text?.startsWith("/done")) {
        bot.sendMessage(msg.chat.id, "Unknown command. Available commands: /start, /post");
      }
      return;
    }

    // Handle non-command messages (for post workflow)
    handleMessage(msg, bot);
  });

  return bot;
}
