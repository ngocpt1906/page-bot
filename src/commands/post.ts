import { Message } from "node-telegram-bot-api";
import TelegramBot from "node-telegram-bot-api";
import { GoogleGenerativeAI } from "@google/generative-ai";
import * as dotenv from "dotenv";

dotenv.config();

const MAX_RETRIES = 3;
const RETRY_DELAY = 2000; // 2 seconds

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
const model = genAI.getGenerativeModel({ 
  model: "models/gemini-2.0-flash",
  generationConfig: {
    temperature: 1,
    topP: 0.95,
    topK: 40
  }
});

let awaitingKeywords = new Set<number>();

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

async function generateContentWithRetry(prompt: string, retries = MAX_RETRIES): Promise<string> {
  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error: any) {
    if (retries > 0 && (error.status === 503 || error.status === 429)) {
      console.log(`Retrying content generation, ${retries} attempts remaining...`);
      await sleep(RETRY_DELAY);
      return generateContentWithRetry(prompt, retries - 1);
    }
    throw error;
  }
}

export async function handlePostCommand(msg: Message, bot: TelegramBot): Promise<void> {
  const chatId = msg.chat.id;
  awaitingKeywords.add(chatId);
  await bot.sendMessage(chatId, "Vui lòng nhập từ khóa để tạo nội dung");
}

export async function handleKeywords(msg: Message, bot: TelegramBot): Promise<void> {
  const chatId = msg.chat.id;
  if (!awaitingKeywords.has(chatId)) return;

  const keywords = msg.text || "";
  awaitingKeywords.delete(chatId);

  try {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error("GEMINI_API_KEY is not set in environment variables");
    }

    await bot.sendMessage(chatId, "Đang tạo nội dung... Vui lòng đợi.");

    const prompt = `Generate a social media post in Vietnamese language using these keywords: ${keywords}. 
                   The post should be engaging, concise, and natural in Vietnamese. Make sure to use proper Vietnamese grammar and tone.
                   If the keywords are in English, translate them appropriately into Vietnamese context.
                   Tạo một bài đăng mạng xã hội bằng tiếng Việt với các từ khóa sau: ${keywords}.`;

    const generatedText = await generateContentWithRetry(prompt);
    await bot.sendMessage(chatId, generatedText);
  } catch (error: any) {
    console.error("Error generating content:", error);
    const errorMessage = error.status === 503 
      ? "Dịch vụ tạm thời không khả dụng. Vui lòng thử lại sau vài phút."
      : "Xin lỗi, không thể tạo nội dung từ các từ khóa của bạn. Vui lòng thử lại.";
    await bot.sendMessage(chatId, errorMessage);
  }
}
