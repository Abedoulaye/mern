import express from "express";
import { loginController, logoutController, meController, refreshController, registerController } from "../controllers/authControllers.ts";
import { authLimiter } from "../middleware/rateLimiter.ts";
import authMiddleware from "../middleware/authMiddleware.ts";


const router = express.Router();

router.post('/register', authLimiter, registerController);
router.post('/login', authLimiter,loginController);
router.post('/refresh', refreshController);
router.post('/logout', logoutController);
router.merge('/me', authMiddleware, meController)
export default router;