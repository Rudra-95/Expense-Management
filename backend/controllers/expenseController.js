import Expense from "../models/Expense.js";

// @desc    Create a new expense
// @route   POST /api/expenses
export const createExpense = async (req, res) => {
    const { category, amount, currency, description, date } = req.body;
    
    try {
        const expense = await Expense.create({
            category,
            amount,
            currency,
            description,
            date,
            userId: req.user.id, // req.user is set by the auth middleware
        });
        res.status(201).json(expense);
    } catch (error) {
        res.status(500).json({ message: `Server Error: ${error.message}` });
    }
};

// @desc    Get expenses for the logged-in employee
// @route   GET /api/expenses/my
export const getMyExpenses = async (req, res) => {
    try {
        const expenses = await Expense.findAll({ where: { userId: req.user.id } });
        res.json(expenses);
    } catch (error) {
        res.status(500).json({ message: `Server Error: ${error.message}` });
    }
};