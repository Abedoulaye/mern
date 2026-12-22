const secret = process.env.JWT_SECRET;
if (!secret) throw new Error('JWT SECRET is NOT set'); // creates a custom error object and immediately stops the current function from running
export const JWT_SECRET = secret;
// another option is just doing process.env.JWT_SECRET! in the code. The ! is a non-null assertion: "I know this is defined." Compiles, no runtime check
