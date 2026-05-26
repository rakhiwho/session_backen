// ================================
// CONTROLLER
// src/controllers/watch.controller.ts
// ================================

import { Request, Response } from "express";

import prisma from "../config/prisma";

// SAVE / UPDATE WATCH DURATION
export const saveWatchDuration = async (req: Request, res: Response) => {
  try {
    const { phoneNumber, videoId, watchedDuration } = req.body;
      console.log("Received watch duration data:", { phoneNumber, videoId, watchedDuration });
    if (!phoneNumber || !videoId) {
      return res.status(400).json({
        message: "Missing required fields",
      });
    }
    // CHECK EXISTING RECORD
    const existing = await prisma.watchDuration.findFirst({
      where: {
        phoneNumber,
        videoId,
      },
    });

    // UPDATE
    if (existing) {
      const updated = await prisma.watchDuration.update({
        where: {
          id: existing.id,
        },

        data: {
          watchedDuration,
        },
      });

      return res.json({
        message: "Watch duration updated",

        data: updated,
      });
    }

    // CREATE
    const created = await prisma.watchDuration.create({
      data: {
        phoneNumber,
        videoId,
        watchedDuration,
      },
    });

    return res.json({
      message: "Watch duration saved",

      data: created,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      message: "Failed to save watch duration",
    });
  }
};

// FETCH WATCH DURATION
export const getWatchDuration = async (req: Request, res: Response) => {
  try {
    const { phoneNumber, videoId } = req.query;

    const watch = await prisma.watchDuration.findFirst({
      where: {
        phoneNumber: String(phoneNumber),

        videoId: String(videoId),
      },
    });

    return res.json({
      data: watch,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      message: "Failed to fetch watch duration",
    });
  }
};
