import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import videoRoutes from "./routes/video";
import router from "./routes/watch.duration";
import authRouter from "./routes/authRoutes";


dotenv.config();
const app = express();
app.use(cookieParser());

app.use(
  cors({
    origin: [`${process.env.FRONTEND_URL}`, "http://localhost:5173"],  // No trailing slash
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  })
);
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    message: "Server running",
  });
});

app.use("/api/auth/", authRouter);
app.use("/api/watched-duration/", router);
app.use("/api/video/", videoRoutes);

const PORT = process.env.PORT || 8000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
