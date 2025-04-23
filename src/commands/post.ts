import { Message } from "node-telegram-bot-api";
import TelegramBot from "node-telegram-bot-api";
import { GoogleGenerativeAI } from "@google/generative-ai";
import * as dotenv from "dotenv";
import { FileHandler } from "../services/fileHandler";
import { createPost, updatePost } from "../services/mongoHandler";

dotenv.config();

const MAX_RETRIES = 3;
const RETRY_DELAY = 2000;
const MAX_IMAGES = 5;

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");
const model = genAI.getGenerativeModel({
  model: "models/gemini-2.0-flash",
  generationConfig: {
    temperature: 1,
    topP: 0.95,
    topK: 40,
  },
});

const fileHandler = new FileHandler(process.env.TELEGRAM_BOT_TOKEN || "");

interface Post {
  _id?: string | { toString(): string };
  userId: number;
  chatId: number;
  keywords: string;
  generatedContent: string;
  images: Array<{
    filename: string;
    path: string;
    mimeType: string;
  }>;
}

interface UserState {
  chatId: number;
  userId: number;
  postId?: string;
  step: "awaiting_keywords" | "awaiting_images" | "complete";
  generatedContent?: string;
  images: Array<{
    filename: string;
    path: string;
    mimeType: string;
  }>;
}

const userStates = new Map<number, UserState>();

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function generateContentWithRetry(
  prompt: string,
  retries = MAX_RETRIES
): Promise<string> {
  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error: any) {
    if (retries > 0 && (error.status === 503 || error.status === 429)) {
      console.log(
        `Retrying content generation, ${retries} attempts remaining...`
      );
      await sleep(RETRY_DELAY);
      return generateContentWithRetry(prompt, retries - 1);
    }
    throw error;
  }
}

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
    step: "awaiting_keywords",
    images: [],
  });

  await bot.sendMessage(chatId, "Vui lòng nhập từ khóa để tạo nội dung");
}

export async function handleMessage(
  msg: Message,
  bot: TelegramBot
): Promise<void> {
  const chatId = msg.chat.id;
  const userState = userStates.get(chatId);

  if (!userState) return;

  try {
    switch (userState.step) {
      case "awaiting_keywords":
        await handleKeywords(msg, bot, userState);
        break;
      case "awaiting_images":
        await handleImages(msg, bot, userState);
        break;
    }
  } catch (error: any) {
    console.error("Error handling message:", error);
    await bot.sendMessage(chatId, "Có lỗi xảy ra. Vui lòng thử lại sau.");
    userStates.delete(chatId);
  }
}

async function handleKeywords(
  msg: Message,
  bot: TelegramBot,
  userState: UserState
): Promise<void> {
  const chatId = msg.chat.id;
  const keywords = msg.text;

  if (!keywords) {
    await bot.sendMessage(chatId, "Vui lòng nhập từ khóa hợp lệ.");
    return;
  }

  try {
    await bot.sendMessage(chatId, "Đang tạo nội dung... Vui lòng đợi.");

    const prompt = `Generate a social media post in Vietnamese language using these keywords: ${keywords}. 
                   The post should be engaging, concise, and natural in Vietnamese. Make sure to use proper Vietnamese grammar and tone.
                   If the keywords are in English, translate them appropriately into Vietnamese context.
                   Tạo một bài đăng mạng xã hội bằng tiếng Việt với các từ khóa sau: ${keywords}.`;

    const generatedContent = await generateContentWithRetry(prompt);

    const post: Post = await createPost({
      userId: userState.userId,
      chatId,
      keywords,
      generatedContent,
      images: [],
    });

    userState.postId = post._id?.toString();
    userState.generatedContent = generatedContent;
    userState.step = "awaiting_images";

    await bot.sendMessage(chatId, generatedContent);
    await bot.sendMessage(
      chatId,
      `Vui lòng gửi ảnh cho bài viết (tối đa ${MAX_IMAGES} ảnh).\nGửi /done khi hoàn tất.`
    );
  } catch (error: any) {
    console.error("Error generating content:", error);
    await bot.sendMessage(
      chatId,
      "Không thể tạo nội dung từ các từ khóa của bạn. Vui lòng thử lại."
    );
    userStates.delete(chatId);
  }
}

async function handleImages(
  msg: Message,
  bot: TelegramBot,
  userState: UserState
): Promise<void> {
  const chatId = msg.chat.id;

  if (msg.text === "/done") {
    if (userState.images.length === 0) {
      await bot.sendMessage(chatId, "Vui lòng gửi ít nhất một ảnh.");
      return;
    }

    await bot.sendMessage(
      chatId,
      "Đã lưu bài viết của bạn. Chúng tôi sẽ xử lý và đăng lên mạng xã hội sau."
    );
    userState.step = "complete";
    userStates.delete(chatId);
    return;
  }

  if (!msg.photo || msg.photo.length === 0) {
    await bot.sendMessage(
      chatId,
      "Vui lòng gửi ảnh hoặc gõ /done để hoàn tất."
    );
    return;
  }

  if (userState.images.length >= MAX_IMAGES) {
    await bot.sendMessage(
      chatId,
      `Bạn đã đạt giới hạn ${MAX_IMAGES} ảnh. Gõ /done để hoàn tất.`
    );
    return;
  }

  try {
    const photo = msg.photo[msg.photo.length - 1];
    const uploadedImage = await fileHandler.downloadTelegramFile(
      bot,
      photo.file_id
    );
    userState.images.push(uploadedImage);

    if (userState.postId) {
      await updatePost(userState.postId, { images: userState.images });
    }

    await bot.sendMessage(
      chatId,
      `Đã lưu ảnh ${userState.images.length}/${MAX_IMAGES}.\nGửi thêm ảnh hoặc gõ /done để hoàn tất.`
    );
  } catch (error) {
    console.error("Error handling image:", error);
    await bot.sendMessage(chatId, "Không thể lưu ảnh. Vui lòng thử lại.");
  }
}
