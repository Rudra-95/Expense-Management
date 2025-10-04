import express from "express";
import { createExpense, getMyExpenses } from "../controllers/expenseController.js";
import { protect } from "../middleware/authMiddleware.js";
const router = express.Router();

router.route('/').post(protect, createExpense);
router.route('/my').get(protect, getMyExpenses);

export default router;