import express from "express";
import { createUser, getUsers, login, signup } from "../controllers/authController.js";
import { admin, protect } from "../middleware/authMiddleware.js";
const router = express.Router();

router.post('/signup', signup);
router.post('/login', login);

// Admin routes for user management
router.route('/users').get(protect, admin, getUsers);
router.route('/create-user').post(protect, admin, createUser);

export default router;