 

import express from "express";

import {
  saveWatchDuration,
  getWatchDuration,
} from "../controllers/watchDuration";

const router = express.Router();

// SAVE / UPDATE
router.post("/save", saveWatchDuration);

// FETCH
router.get("/", getWatchDuration);

export default router;
