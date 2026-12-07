import { randomUUID } from 'node:crypto';
import { mkdir } from 'node:fs/promises';
import { extname, resolve } from 'node:path';
import { BadRequestException, Controller, HttpCode, HttpStatus, Post, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import type { Request } from 'express';
import type { Express } from 'express';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
const uploadDirectory = resolve(process.cwd(), 'uploads');
const extensions: Record<string, string> = { 'image/jpeg': '.jpg', 'image/png': '.png', 'application/pdf': '.pdf' };
@Controller('uploads')
@UseGuards(JwtAuthGuard)
export class UploadsController {
  @Post() @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(FileInterceptor('file', {
    storage: diskStorage({
      destination: (_request, _file, callback) => { void mkdir(uploadDirectory, { recursive: true }).then(() => callback(null, uploadDirectory)).catch((error: Error) => callback(error, uploadDirectory)); },
      filename: (_request, file, callback) => callback(null, `${randomUUID()}${extensions[file.mimetype] ?? extname(file.originalname).toLowerCase()}`),
    }),
    limits: { fileSize: 5 * 1024 * 1024, files: 1 },
    fileFilter: (_request: Request, file, callback) => { if (!extensions[file.mimetype]) { callback(new BadRequestException('Only JPEG, PNG, and PDF files are allowed'), false); return; } callback(null, true); },
  }))
  upload(@UploadedFile() file: Express.Multer.File) {
    if (!file) throw new BadRequestException('A file is required');
    return { message: 'File uploaded', filename: file.filename, size: file.size, mimetype: file.mimetype };
  }
}

