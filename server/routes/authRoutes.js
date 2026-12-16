import { Router } from 'express';
import { body } from 'express-validator';
import { register, login, me } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
const router = Router();
router.post('/register', [body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 80 }), body('email').isEmail().withMessage('Enter a valid email'), body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters')], register);
router.post('/login', [body('email').isEmail().withMessage('Enter a valid email'), body('password').notEmpty().withMessage('Password is required')], login);
router.get('/me', protect, me);
export default router;
