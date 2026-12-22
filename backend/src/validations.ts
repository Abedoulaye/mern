export type Credentials = {
    validUsername: string,
    validPassword: string,
};

export function validateRegister (username: unknown, password: unknown): Credentials| Error {
    if (typeof username !== 'string' || username.trim() === '') {
        return new Error('invalid username');
    }
    if (typeof password !== 'string' || password.length < 8) {
        return new Error('password must be at least 8 characters'); // // one of the reasons we care if ita string or not is that .length won't work if its something else so we check that first
    }
    if (Buffer.byteLength(password, 'utf8') > 72) {
        return new Error('password cannot be longer than 72 characters');
    } // because bcrypt truncates at 72 bytes. we use this syntax instead of length since .length is not like len() in go that checks bytes.

    return {validUsername: username.trim(), validPassword: password}
}

export function validateLogin(username: unknown, password: unknown): Credentials | Error {
  if (typeof username !== 'string' || username.trim() === '') {
    return new Error('username and password are required');
  }
  if (typeof password !== 'string') {
    return new Error('username and password are required');
  }
  return { validUsername: username.trim(), validPassword: password };
}