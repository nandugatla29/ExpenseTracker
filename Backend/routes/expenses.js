import express from "express";

import {
  addExpense,
  getUserExpenses,
  updateExpense,
  deleteExpense
} from "../controllers/expenseController.js";

import {
  verifyToken
} from "../middleware/auth.js";

const router = express.Router();

router.post(
  "/",
  verifyToken,
  addExpense
);

router.get(
  "/my",
  verifyToken,
  getUserExpenses
);

router.put(
  "/:id",
  verifyToken,
  updateExpense
);

router.delete(
  "/:id",
  verifyToken,
  deleteExpense
);

export default router;