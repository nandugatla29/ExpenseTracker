import express from "express";

import {
  getProfile,
  changePassword
} from "../controllers/userController.js";

import {
  verifyToken
} from "../middleware/auth.js";

const router = express.Router();

router.get(
  "/profile",
  verifyToken,
  getProfile
);

router.put(
  "/change-password",
  verifyToken,
  changePassword
);

export default router;