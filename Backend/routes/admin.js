import express from "express";

import {
  getAllUsers,
  getDailyReport,
  getMonthlyReport,
  getSalaryCalculation
} from "../controllers/adminController.js";

import {
  verifyToken,
  authorizeRole
} from "../middleware/auth.js";

const router = express.Router();

router.use(verifyToken);

router.use(
  authorizeRole(["admin"])
);

router.get(
  "/users",
  getAllUsers
);

router.get(
  "/day-report",
  getDailyReport
);

router.get(
  "/month-report",
  getMonthlyReport
);

router.get(
  "/salary",
  getSalaryCalculation
);

export default router;