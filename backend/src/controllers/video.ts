import { Request, Response } from "express";

import prisma from "../config/prisma";
import fs from "fs";
import imagekit from "../config/imageKit";
 

export const uploadVideo = async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "No file uploaded",
      });
    }

    const fileBuffer = fs.readFileSync(req.file.path);

    // Upload to ImageKit
    const result = await imagekit.upload({
      file: fileBuffer,
      fileName: req.file.originalname,
      folder: "/my-app",
    });

    // Delete local temp file
    fs.unlinkSync(req.file.path);

    // Save in DB
    const video = await prisma.video.create({
      data: {
        title: req.file.originalname,
        videoUrl: result.url,
      },
    });

    return res.json({
      success: true,
      data: video,
    });

  } catch (error: any) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: "Upload failed",
      error: error.message,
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
