import { Message } from "node-telegram-bot-api";
import TelegramBot from "node-telegram-bot-api";
import * as dotenv from "dotenv";
import { createPost } from "../services/mongoHandler";
import { createFacebookPost } from "../crawler/createPost";
import { FACEBOOK_GROUP_IDS } from "../utils/common";

dotenv.config();

interface Post {
  _id?: string | { toString(): string };
  userId: number;
  chatId: number;
  content: string;
}

interface UserState {
  chatId: number;
  userId: number;
  step: "awaiting_content";
}

const userStates = new Map<number, UserState>();

export async function handlePostCommand(
  msg: Message,
  bot: TelegramBot
): Promise<void> {
  const chatId = msg.chat.id;
  const userId = msg.from?.id;

  if (!userId) {
    await bot.sendMessage(chatId, "Could not identify user.");
    return;
  }

  userStates.set(chatId, {
    chatId,
    userId,
    step: "awaiting_content",
  });

  await bot.sendMessage(chatId, "Vui lòng nhập nội dung bài viết");
}

export async function handleMessage(
  msg: Message,
  bot: TelegramBot
): Promise<void> {
  const chatId = msg.chat.id;
  const userState = userStates.get(chatId);

  if (!userState) return;

  try {
    if (userState.step === "awaiting_content") {
      await handleContent(msg, bot, userState);
    }
  } catch (error: unknown) {
    console.error("Error handling message:", error);
    await bot.sendMessage(chatId, "Có lỗi xảy ra. Vui lòng thử lại sau.");
    userStates.delete(chatId);
  }
}

async function handleContent(
  msg: Message,
  bot: TelegramBot,
  userState: UserState
): Promise<void> {
  const chatId = msg.chat.id;
  const content = msg.text;

  if (!content?.trim()) {
    await bot.sendMessage(chatId, "Vui lòng nhập nội dung hợp lệ.");
    return;
  }

  try {
    const post: Post = await createPost({
      userId: userState.userId,
      chatId,
      content: content.trim(),
    });

    await bot.sendMessage(chatId, "Đã lưu bài viết. Đang post lên group...");
    await createFacebookPost(FACEBOOK_GROUP_IDS[0], content.trim());
    await bot.sendMessage(chatId, "Post lên group thành công.");

    userStates.delete(chatId);
  } catch (error: unknown) {
    console.error("Error saving/posting content:", error);
    await bot.sendMessage(
      chatId,
      "Không thể lưu hoặc đăng bài. Vui lòng thử lại."
    );
    userStates.delete(chatId);
  }
}
