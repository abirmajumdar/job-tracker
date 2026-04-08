import express from 'express';
import { parseJob, generateSuggestions } from '../controllers/aiController';
import { authenticateToken } from '../middleware/auth';

const router = express.Router();

// Both routes require authentication
router.use(authenticateToken);

router.post('/parse', parseJob);
router.post('/suggestions', generateSuggestions);
router.get('/test', (req, res) => {
  res.json({ message: 'AI route is working!' });
});

export default router;