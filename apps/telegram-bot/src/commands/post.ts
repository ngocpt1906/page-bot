import { Message } from "node-telegram-bot-api";
import TelegramBot from "node-telegram-bot-api";
import { GoogleGenerativeAI } from "@google/generative-ai";
import * as dotenv from "dotenv";
import axios from "axios";
import { FileHandler } from "../services/fileHandler";
import { createFacebookPost } from "../crawler/createPost";
import { FACEBOOK_AI_GROUP_IDS } from "../utils/common";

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

const BACKEND_API_URL = process.env.BACKEND_API_URL || "http://localhost:3000";
const API_KEY = process.env.API_KEY || "";

interface Post {
  _id?: string;
  userId: number;
  chatId: number;
  keywords: string;
  generatedContent: Array<{
    title: string;
    content: string;
  }>;
}

interface UserState {
  chatId: number;
  userId: number;
  postId?: string;
  step: "awaiting_keywords" | "complete";
  generatedContent?: Array<{
    title: string;
    content: string;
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

async function createPost(postData: Omit<Post, '_id'>): Promise<Post> {
  const response = await axios.post(
    `${BACKEND_API_URL}/posts`,
    postData,
    {
      headers: {
        'x-api-key': API_KEY,
        'Content-Type': 'application/json',
      },
    }
  );
  return response.data;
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
    if (userState.step === "awaiting_keywords") {
      await handleKeywords(msg, bot, userState);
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

    const prompt = `Tạo ba bài đăng mạng xã hội bằng tiếng Việt với các từ khóa sau: ${keywords}. 
    - Hãy xử dụng giọng điệu hài hước, bựa bựa một chút.
    - Mỗi bài viết được đặt trong cặp dấu [] và chỉ trả về nội dung bài viết, không có gì khác.
    - Mỗi bài viết dài khoảng 100 từ.
    - Gắn tag #tuanhphantravel và keywords vào cuối bài viết.`;

    const generatedContent = await generateContentWithRetry(prompt);

    // Parse the generated content into an array of posts with title and content
    const posts = generatedContent
      .split("[")
      .filter((post) => post.trim())
      .map((post) => {
        const cleanPost = post.replace("]", "").trim();
        // Split the post into title and content
        const [title, ...contentParts] = cleanPost.split(".");
        const content = contentParts.join("\n").trim();
        return {
          title: title.trim(),
          content: content,
        };
      });

    const post: Post = await createPost({
      userId: userState.userId,
      chatId,
      keywords,
      generatedContent: posts,
    });

    userState.postId = post._id;
    userState.generatedContent = posts;
    userState.step = "complete";
    
    // Send each post separately with title and content
    for (const post of posts) {
      await bot.sendMessage(chatId, `*${post.title}*\n\n${post.content}`, {
        parse_mode: "Markdown",
      });
    }

    const randomPost = posts[Math.floor(Math.random() * posts.length)];

    await bot.sendMessage(
      chatId,
      "Đã lưu bài viết của bạn. Đang post lên group..."
    );
    await createFacebookPost(FACEBOOK_AI_GROUP_IDS[0], `*${randomPost.title}*\n\n${randomPost.content}`);

    await bot.sendMessage(chatId, "Post lên group thành công.");

    userStates.delete(chatId);
  } catch (error: any) {
    console.error("Error generating content:", error);
    await bot.sendMessage(
      chatId,
      "Không thể tạo nội dung từ các từ khóa của bạn. Vui lòng thử lại."
    );
    userStates.delete(chatId);
  }
}
