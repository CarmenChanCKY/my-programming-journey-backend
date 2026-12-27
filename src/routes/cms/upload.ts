import express, { NextFunction, Request, Response } from "express";
import multer from "multer";
import ImageUploader from "@/modules/image_upload/image_uploader";
import os from "os";
import {
  validateFileSize,
  validateFileType,
} from "@/modules/image_upload/image_validator";

const cmsUploaderRouter = express.Router();

const storage = multer.diskStorage({
  destination: os.tmpdir(),
  filename: (req, file, callback) => callback(null, `${file.originalname}`),
});
const MAX_UPLOAD_SIZE_BYTES = 8 * 1_000_000;
const upload = multer({
  storage,
  limits: { fileSize: MAX_UPLOAD_SIZE_BYTES },
});

const uploadSingleFile = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  upload.single("file")(req, res, (error) => {
    if (!error) {
      next();
      return;
    }

    if (
      error instanceof multer.MulterError &&
      error.code === "LIMIT_FILE_SIZE"
    ) {
      res.status(413).send({
        success: false,
        type: "error",
        data: "File size cannot exceed 8 MB",
      });
      return;
    }

    next(error);
  });
};

cmsUploaderRouter.post(
  "/",
  uploadSingleFile,
  async (req: Request, res: Response, next: NextFunction) => {
    if (!req.file || !req.file.path) {
      return res.send({
        success: false,
        type: "error",
        data: "No file provided",
      });
    }

    // validate upload file
    const fileSizeValid = validateFileSize(req.file);
    if (!fileSizeValid.success) {
      return res.send(fileSizeValid);
    }

    const fileTypeValid = validateFileType(req.file);
    if (!fileTypeValid.success) {
      return res.send(fileTypeValid);
    }

    return res.send(await ImageUploader(req.file));
  }
);

export default cmsUploaderRouter;
