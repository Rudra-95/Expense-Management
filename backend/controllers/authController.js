import jwt from "jsonwebtoken";
import User from "../models/User.js";

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

// @desc    Register a new user (and company for first admin)
// @route   POST /api/auth/signup
export const signup = async (req, res) => {
    const { name, email, password, role, companyCurrency } = req.body;

    try {
        const userExists = await User.findOne({ where: { email } });
        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // On first signup, the user is the Admin and sets the company currency
        const isFirstUser = (await User.count()) === 0;
        const userRole = isFirstUser ? 'admin' : (role || 'employee');
        
        const user = await User.create({
            name,
            email,
            password,
            role: userRole,
            companyCurrency: isFirstUser ? companyCurrency : null,
        });

        if (user) {
            res.status(201).json({
                _id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                token: generateToken(user.id),
            });
        } else {
            res.status(400).json({ message: 'Invalid user data' });
        }
    } catch (error) {
        res.status(500).json({ message: `Server Error: ${error.message}` });
    }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
export const login = async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await User.findOne({ where: { email } });

        if (user && (await user.matchPassword(password))) {
            res.json({
                _id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                token: generateToken(user.id),
            });
        } else {
            res.status(401).json({ message: 'Invalid email or password' });
        }
    } catch (error) {
        res.status(500).json({ message: `Server Error: ${error.message}` });
    }
};

// @desc    Create a user (by Admin)
// @route   POST /api/auth/create-user
export const createUser = async (req, res) => {
    const { name, email, password, role, managerId } = req.body;

    try {
        const userExists = await User.findOne({ where: { email } });
        if (userExists) {
            return res.status(400).json({ message: 'User with that email already exists' });
        }

        const user = await User.create({
            name,
            email,
            password,
            role,
            managerId: role === 'employee' ? managerId : null,
        });

        res.status(201).json({
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
        });
    } catch (error) {
        res.status(500).json({ message: `Server Error: ${error.message}` });
    }
};

// @desc    Get all users (for admin view)
// @route   GET /api/auth/users
export const getUsers = async (req, res) => {
    try {
        const users = await User.findAll({ attributes: { exclude: ['password'] } });
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: `Server Error: ${error.message}` });
    }
};