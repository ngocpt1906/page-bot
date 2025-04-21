import { Message } from "node-telegram-bot-api";
import TelegramBot from "node-telegram-bot-api";
import { HfInference } from "@huggingface/inference";
import * as dotenv from "dotenv";

dotenv.config();

// Initialize Hugging Face with API token
const hf = new HfInference(process.env.HUGGINGFACE_TOKEN);

// Use a specific small model that's available for free inference
const MODEL_ID = "openai-community/gpt2";

let awaitingKeywords = new Set<number>();

export async function handlePostCommand(msg: Message, bot: TelegramBot): Promise<void> {
  const chatId = msg.chat.id;
  awaitingKeywords.add(chatId);
  await bot.sendMessage(chatId, "Please input keywords");
}

export async function handleKeywords(msg: Message, bot: TelegramBot): Promise<void> {
  const chatId = msg.chat.id;
  if (!awaitingKeywords.has(chatId)) return;

  const keywords = msg.text || "";
  awaitingKeywords.delete(chatId);

  try {
    if (!process.env.HUGGINGFACE_TOKEN) {
      throw new Error("HUGGINGFACE_TOKEN is not set in environment variables");
    }

    const response = await hf.textGeneration({
      model: MODEL_ID,
      inputs: keywords,
      parameters: {
        max_length: 100,
        temperature: 0.7,
        do_sample: true
      }
    });

    await bot.sendMessage(chatId, response.generated_text);
  } catch (error) {
    console.error("Error generating text:", error);
    await bot.sendMessage(chatId, "Sorry, I couldn't generate text from your keywords. Please try again.");
  }
}