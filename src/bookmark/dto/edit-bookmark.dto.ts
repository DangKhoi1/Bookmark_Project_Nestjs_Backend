import { IsArray, IsNumber, IsOptional, IsString } from 'class-validator';

export class EditBookmarkDto {
  @IsString()
  @IsOptional()
  title?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  link?: string;

  @IsNumber()
  @IsOptional()
  categoryId?: number | null;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  tagNames?: string[];
}
