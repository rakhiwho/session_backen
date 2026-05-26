import express from "express";

import upload from "../middleWare/fileHandling";
import { auth } from "../middleWare/auth";

import {
  getVideos,
  uploadVideo,
} from "../controllers/video";

const router = express.Router();

// PUBLIC ROUTE
router.get("/", getVideos);

// PROTECTED ROUTE
router.post(
  "/upload",
  auth,
  upload.single("video"),
  uploadVideo
);

export default router;