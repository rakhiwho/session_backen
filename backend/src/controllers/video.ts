import { Request, Response } from "express";

import prisma from "../config/prisma";
import fs from "fs";
import imagekit from "../config/imagekit.js";
 

export const uploadVideo = async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "No file uploaded",
      });
    }

    const fileBuffer = fs.readFileSync(req.file.path);

    const result = await imagekit.upload({
      file: fileBuffer,
      fileName: req.file.originalname,
      folder: "/my-app",
    });

    fs.unlinkSync(req.file.path);

    res.json({
      success: true,
      url: result.url,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Upload failed",
    });
  }
};

export const getVideos = async (req: Request, res: Response) => {
  try {
    const videos = await prisma.video.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.json({
      data: videos,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      message: "Failed to fetch videos",
    });
  }
};
