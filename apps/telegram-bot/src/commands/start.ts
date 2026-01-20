import { Message } from "node-telegram-bot-api";

export async function handleStartCommand(
  msg: Message,
  bot: any
): Promise<void> {
  const chatId = msg.chat.id;
  await bot.sendMessage(chatId, "Welcome");
}
