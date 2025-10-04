import express from "express";
import { approveExpense, getPendingExpenses, rejectExpense } from "../controllers/approvalController.js";
import { manager, protect } from "../middleware/authMiddleware.js";
const router = express.Router();

router.route('/pending').get(protect, manager, getPendingExpenses);
router.route('/:id/approve').put(protect, manager, approveExpense);
router.route('/:id/reject').put(protect, manager, rejectExpense);

export default router;