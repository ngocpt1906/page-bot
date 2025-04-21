import { GoogleGenerativeAI } from "@google/generative-ai";
import * as dotenv from "dotenv";

dotenv.config();

async function testGeminiAPI() {
    try {
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
        console.log('API Key:', process.env.GEMINI_API_KEY);
        
        const model = genAI.getGenerativeModel({ model: "models/gemini-2.0-flash" });
        
        const prompt = "Hello, this is a test message. Please respond with a simple 'Hello back!'";
        
        console.log('Sending test request...');
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();
        
        console.log('Response received:', text);
        console.log('API test successful!');
    } catch (error) {
        console.error('Error testing Gemini API:', error);
    }
}

testGeminiAPI();