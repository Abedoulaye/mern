import jwt from 'jsonwebtoken'
import { JWT_SECRET } from '../config.ts'
import type { Request, Response, NextFunction } from 'express'

function authMiddleware(req: Request, res: Response, next: NextFunction) {
    const authHeader = req.headers['authorization'];
    if (!authHeader?.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'No token provided' });
    }
    const token = authHeader.slice(7);


    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        if (typeof decoded === 'string' || typeof decoded.id !== 'number') {
            return res.status(401).json({ message: 'Invalid token' });
        }
        req.userID = decoded.id;
        next();
    } catch {
        return res.status(401).json({ message: 'Invalid token' });
    }
}

export default authMiddleware