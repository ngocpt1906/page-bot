import { IsString, IsNumber, IsArray, ValidateNested, IsOptional, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';

class GeneratedContentDto {
  @IsString()
  title: string;

  @IsString()
  content: string;
}

export class CreatePostDto {
  @IsNumber()
  userId: number;

  @IsNumber()
  chatId: number;

  @IsString()
  keywords: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => GeneratedContentDto)
  generatedContent: GeneratedContentDto[];

  @IsOptional()
  @IsEnum(['draft', 'pending', 'published'])
  status?: 'draft' | 'pending' | 'published';
}
