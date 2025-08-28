import { HttpException } from '@nestjs/common';
import { diskStorage } from 'multer';
import { extname } from 'path';

export class UploadFileUtil {
  static configGenerator(
    key: string,
    dest: string,
    fileSize: number,
    allowedTypes: string[],
  ) {
    return {
      storage: diskStorage({
        destination: dest,
        filename: (
          req: Express.Request,
          file: Express.Multer.File,
          cb: (error: Error | null, filename: string) => void,
        ) => {
          const uniqueSuffix =
            Date.now() + '-' + Math.round(Math.random() * 1e9);
          const ext = extname(file.originalname);
          cb(null, `${uniqueSuffix}${ext}`);
        },
      }),
      limits: { fileSize: fileSize },
      fileFilter: (
        req: Express.Request,
        file: Express.Multer.File,
        cb: (arg0: Error | null, arg1: boolean) => void,
      ) => {
        const cleanMimeType = file.mimetype.trim().toLowerCase();

        if (allowedTypes.includes(cleanMimeType)) {
          cb(null, true);
        } else {
          cb(
            new HttpException(
              [
                {
                  code: 'invalid_type',
                  path: [key],
                  message: 'Invalid file type: image/jpeg',
                },
              ],
              400,
            ),
            false,
          );
        }
      },
    };
  }
}
