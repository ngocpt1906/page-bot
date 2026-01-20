import * as fs from 'fs';
import * as path from 'path';
import axios from 'axios';
import TelegramBot from 'node-telegram-bot-api';

export interface UploadedImage {
  filename: string;
  path: string;
  mimeType: string;
}

export class FileHandler {
  private uploadDir: string;
  private botToken: string;

  constructor(botToken: string) {
    this.uploadDir = path.join(process.cwd(), 'uploads');
    this.botToken = botToken;
    this.ensureUploadDirectory();
  }

  private ensureUploadDirectory(): void {
    if (!fs.existsSync(this.uploadDir)) {
      fs.mkdirSync(this.uploadDir, { recursive: true });
    }
  }

  async downloadTelegramFile(bot: TelegramBot, fileId: string): Promise<UploadedImage> {
    const file = await bot.getFile(fileId);
    const filePath = file.file_path;
    
    if (!filePath) {
      throw new Error('Could not get file path from Telegram');
    }
    
    const fileUrl = `https://api.telegram.org/file/bot${this.botToken}/${filePath}`;
    const response = await axios.get(fileUrl, { responseType: 'arraybuffer' });
    
    const mimeType = response.headers['content-type'];
    const extension = mimeType.split('/')[1];
    const filename = `${Date.now()}-${Math.random().toString(36).substring(7)}.${extension}`;
    const fullPath = path.join(this.uploadDir, filename);
    
    fs.writeFileSync(fullPath, response.data);
    
    return {
      filename,
      path: fullPath,
      mimeType
    };
  }
}
