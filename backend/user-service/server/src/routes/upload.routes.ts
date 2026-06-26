import { Router, Response } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { auth } from "../middleware/auth";
import { AuthRequest, UserPayload } from "../types";
import { User } from "../models/User";
import { publishUserFinished } from "../consumers/userPublisher";
import {
  generateAccessToken,
  generateRefreshToken,
  TokenPayload,
  setTokenCookies
} from "../utils/token";

const uploadRouter = Router();

const uploadDir = "/app/uploads";
const avatarDir = path.join(uploadDir, "avatars");
const bannerDir = path.join(uploadDir, "banners");
const tempDir = path.join(uploadDir, "temp");

[avatarDir, bannerDir, tempDir].forEach((dir) => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, tempDir);
  },
  filename: (_req, file, cb) => {
    const uniqueName = `${Date.now()}-${file.originalname}`;
    cb(null, uniqueName);
  },
});

const fileFilter = (_req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Only image files are allowed (jpeg, png, gif, webp)"));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 },
});

uploadRouter.post("/upload", auth, upload.single("file"), async (req: AuthRequest, res: Response) => {
  try {
    const userData = req.user as UserPayload;
    const type = req.body.type;

    if (!req.file) {
      res.status(400).json({ success: false, error: "No file uploaded" });
      return;
    }

    if (type !== "avatar" && type !== "cover") {
      fs.unlinkSync(req.file.path);
      res.status(400).json({ success: false, error: "Invalid type. Use 'avatar' or 'cover'" });
      return;
    }

    const ext = path.extname(req.file.originalname);
    const finalFilename = `user_${userData.user_id}_${type}${ext}`;
    const destDir = type === "avatar" ? avatarDir : bannerDir;
    const finalPath = path.join(destDir, finalFilename);

    const user = await User.findByPk(userData.user_id);
    if (!user) {
      fs.unlinkSync(req.file.path);
      res.status(404).json({ success: false, error: "User not found" });
      return;
    }
    if (user) {
      const oldUrl = type === "avatar" ? user.img : user.banner;
      if (oldUrl && oldUrl.startsWith("/uploads/")) {
        const oldFilePath = path.join(uploadDir, "..", oldUrl);
        if (fs.existsSync(oldFilePath)) {
          fs.unlinkSync(oldFilePath);
          console.log("[Upload] Deleted old file:", oldFilePath);
        }
      }
    }

    fs.renameSync(req.file.path, finalPath);

    const fileUrl = `/uploads/${type === "avatar" ? "avatars" : "banners"}/${finalFilename}`;

    const updateField = type === "avatar" ? { img: fileUrl } : { banner: fileUrl };
    await User.update(updateField, { where: { user_id: userData.user_id } });

    await publishUserFinished(userData.user_id, userData.username, type === "avatar" ? fileUrl : userData.avatar, "update");

    const payload: TokenPayload = {
      user_id: user.user_id,
      username: user.username,
      avatar: ( type === "avatar" ? fileUrl : user.get("img") as string),
    };

    const accessToken = await generateAccessToken(payload);
    const refreshToken = await generateRefreshToken(payload);

    setTokenCookies(res, accessToken, refreshToken);

    console.log(`[Upload] ${type} saved: ${fileUrl}`);

    res.status(200).json({
      success: true,
      url: fileUrl,
      message: `${type} updated successfully`,
    });
  } catch (error) {
    console.error("[Upload] Error:", error);
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ success: false, error: "Upload failed" });
  }
});

export { uploadRouter };
