import { Router } from 'express';
import { login, getProfile } from '../controllers/authController.js';
import { authenticateJWT } from '../middlewares/authMiddleware.js';

const router = Router();

// Route for login
router.post('/login', login);

// Route to fetch profile (requires valid JWT token)
router.get('/profile', authenticateJWT, getProfile);

export default router;
