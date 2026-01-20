import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type PostDocument = Post & Document;

@Schema({ timestamps: true })
export class Post {
  @Prop({ required: true })
  userId: number;

  @Prop({ required: true })
  chatId: number;

  @Prop({ required: true })
  keywords: string;

  @Prop({
    type: [
      {
        title: { type: String, required: true },
        content: { type: String, required: true },
      },
    ],
    required: true,
  })
  generatedContent: Array<{
    title: string;
    content: string;
  }>;

  @Prop({
    type: String,
    enum: ['draft', 'pending', 'published'],
    default: 'draft',
  })
  status: 'draft' | 'pending' | 'published';
}

export const PostSchema = SchemaFactory.createForClass(Post);
