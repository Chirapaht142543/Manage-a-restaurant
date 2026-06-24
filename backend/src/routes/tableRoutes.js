import { Router } from 'express';
import { openTable } from '../controllers/tableController.js';
import { authenticateJWT, authorizeRoles } from '../middlewares/authMiddleware.js';

const router = Router();

// Route to open a new table session and generate QR Code (requires authenticated OWNER or STAFF)
router.post('/:tableId/open', authenticateJWT, authorizeRoles('OWNER', 'STAFF'), openTable);

export default router;
