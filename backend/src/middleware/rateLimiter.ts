import rateLimit from 'express-rate-limit';

export const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,       // 15 min
    limit: 10,                       // v7+ name; `max` still works but is deprecated
    standardHeaders: true,           // RateLimit-* headers
    legacyHeaders: false,            // drop X-RateLimit-*
    message: { message: 'too many attempts, try again later' },
});