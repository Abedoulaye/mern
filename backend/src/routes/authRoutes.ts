import express from "express";
import { loginController, registerController } from "../controllers/authControllers.ts";
import { authLimiter } from "../middleware/rateLimiter.ts";


const router = express.Router();

router.post('/register', authLimiter, registerController);
router.post('/login', authLimiter,loginController);

export default router;