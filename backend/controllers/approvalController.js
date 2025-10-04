import { Op } from "sequelize";
import Expense from "../models/Expense.js";
import User from "../models/User.js";

// @desc    Get expenses waiting for the manager's approval
// @route   GET /api/approvals/pending
export const getPendingExpenses = async (req, res) => {
    try {
        // Find all users who report to this manager
        const subordinates = await User.findAll({
            where: { managerId: req.user.id },
            attributes: ['id'],
        });
        const subordinateIds = subordinates.map(s => s.id);

        // Find all pending expenses from those subordinates
        const expenses = await Expense.findAll({
            where: {
                userId: { [Op.in]: subordinateIds },
                status: 'pending',
            },
            include: [{ model: User, attributes: ['name', 'email'] }] // Include employee info
        });

        res.json(expenses);
    } catch (error) {
        res.status(500).json({ message: `Server Error: ${error.message}` });
    }
};

// @desc    Approve an expense
// @route   PUT /api/approvals/:id/approve
export const approveExpense = async (req, res) => {
    try {
        const { comment } = req.body;
        const expense = await Expense.findByPk(req.params.id);

        if (expense) {
            expense.status = 'approved';
            expense.approverComment = comment || 'Approved';
            await expense.save();
            res.json({ message: 'Expense approved' });
        } else {
            res.status(404).json({ message: 'Expense not found' });
        }
    } catch (error) {
        res.status(500).json({ message: `Server Error: ${error.message}` });
    }
};

// @desc    Reject an expense
// @route   PUT /api/approvals/:id/reject
export const rejectExpense = async (req, res) => {
    try {
        const { comment } = req.body;
        const expense = await Expense.findByPk(req.params.id);

        if (expense) {
            expense.status = 'rejected';
            expense.approverComment = comment || 'Rejected';
            await expense.save();
            res.json({ message: 'Expense rejected' });
        } else {
            res.status(404).json({ message: 'Expense not found' });
        }
    } catch (error) {
        res.status(500).json({ message: `Server Error: ${error.message}` });
    }
};