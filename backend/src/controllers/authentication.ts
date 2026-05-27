import { Request, Response } from "express";
import prisma from "../config/prisma";
import jwt from "jsonwebtoken";
import axios from "axios";

// =======================
// MSG91 CONFIG
// =======================
const MSG91_AUTH_KEY = "376297Az74z7Rk4Ggw626a74dbP1";
const MSG91_TEMPLATE_ID = "6a0db8a08f6fbf47fa0d77a5";
const MSG91_SENDER_ID = "ownmor";

// =======================
// SEND OTP
// =======================
export const sendOtp = async (req: Request, res: Response) => {
  try {
    const { phoneNumber } = req.body;

    if (!phoneNumber) {
      return res.status(400).json({
        success: false,
        message: "Phone number is required",
      });
    }

    // Remove spaces/special chars if any
    const cleanPhone = phoneNumber.toString().replace(/\D/g, "");

    // =======================
    // SEND OTP USING MSG91
    // =======================
    const response = await axios.post(
      `https://control.msg91.com/api/v5/otp`,
      {
        template_id: MSG91_TEMPLATE_ID,
        mobile: `91${cleanPhone}`,
      },
      {
        headers: {
          authkey: MSG91_AUTH_KEY,
          "Content-Type": "application/json",
        },
      }
    );
 console.log("MSG91 OTP Response:",  phoneNumber);
    console.log("MSG91 Response:", response.data);

    return res.status(200).json({
      success: true,
      message: "OTP sent successfully",
      data: response.data,
    });
  } catch (error: any) {
    console.error(
      "MSG91 OTP Error:",
      error.response?.data || error.message
    );

    return res.status(500).json({
      success: false,
      message: "Failed to send OTP",
      error: error.response?.data || error.message,
    });
  }
};

// =======================
// VERIFY OTP
// =======================
export const verifyOtp = async (req: Request, res: Response) => {
  try {
    const { otp, phoneNumber, name } = req.body;

    if (!otp || !phoneNumber) {
      return res.status(400).json({
        success: false,
        message: "OTP and phone number are required",
      });
    }

    const cleanPhone = phoneNumber.toString().replace(/\D/g, "");

    // VERIFY OTP
    const response = await axios.get(
      `https://control.msg91.com/api/v5/otp/verify`,
      {
        params: {
          otp,
          mobile: `91${cleanPhone}`,
        },
        headers: {
          authkey: MSG91_AUTH_KEY,
        },
      }
    );

    if (response.data.type !== "success") {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP",
      });
    }

    // CREATE OR UPDATE USER
    const user = await prisma.user.upsert({
      where: {
        phoneNumber: cleanPhone,
      },
      update: {
        name: name || undefined,
      },
      create: {
        phoneNumber: cleanPhone,
        name: name || "User",
        city: "",
        country: "",
      },
    });

    // JWT
    const token = jwt.sign(
      {
        userId: user.id,
        phoneNumber: user.phoneNumber,
      },
      process.env.JWT_SECRET!,
      {
        expiresIn: "7d",
      }
    );

    // COOKIE
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite:
        process.env.NODE_ENV === "production"
          ? "none"
          : "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      success: true,
      message: "OTP verified successfully",
      user,
      token,
    });

  } catch (error: any) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: "Verification failed",
    });
  }
};
// =======================
// CREATE USER
// =======================
export const createUser = async (req: Request, res: Response) => {
  try {
    const { name, phoneNumber, city, country } = req.body;

    const data = await prisma.user.create({
      data: {
        name,
        phoneNumber,
        city,
        country,
      },
    });

    return res.status(201).json({
      success: true,
      message: "User created successfully",
      data,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};


export const getMe = async (req: Request, res: Response) => {
  try {
    const token = req.cookies.token;
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET!);
    // decoded should have phoneNumber
    const phoneNumber = (decoded as any).phoneNumber;
    if (!phoneNumber) {
      return res.status(401).json({
        success: false,
        message: "Invalid token payload",
      });
    }
    // Fetch user from DB
    const user = await prisma.user.findFirst({
      where: { phoneNumber },
      select: { id: true, name: true, phoneNumber: true, city: true, country: true },
    });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }
    return res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid token",
    });
  }
};
