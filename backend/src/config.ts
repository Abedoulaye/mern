const secret = process.env.JWT_SECRET;
if (!secret) throw new Error('JWT SECRET is NOT set'); // creates a custom error object and immediately stops the current function from running
export const JWT_SECRET = secret;
// another option is just doing process.env.JWT_SECRET! in the code. The ! is a non-null assertion: "I know this is defined." Compiles, no runtime check

export const ACCESS_TOKEN_TTL = '15m'; // access token expires after 15 minutes                       
export const REFRESH_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000; // refresh token continues its job for 7 days
export const REFRESH_COOKIE_NAME = 'refresh_token'; // the name we will use in the browser

const isProd = process.env.NODE_ENV === 'production';
export const refreshCookieOptions = {
    httpOnly: true,
    secure: isProd,
    sameSite: 'strict' as const,
    path: '/auth',                 // only sent to /auth/* routes
    maxAge: REFRESH_TOKEN_TTL_MS,
};