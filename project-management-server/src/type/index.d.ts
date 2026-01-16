import { Types } from "mongoose";

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: Types.ObjectId | string;
        email?: string;
        name?: string;
      };
      file?:{
        fileaname: Express.Multer.File;
      }
    }
  }
}

export {};
