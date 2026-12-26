import {type Request, type Response} from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import prisma from "../prismaClient.ts";
import { Prisma } from '../../generated/prisma/client.ts'; // this isn't my default export prisma but my Prisma namespace
import { validateLogin, validateRegister } from "../validations.ts";
import { ACCESS_TOKEN_TTL, REFRESH_TOKEN_TTL_MS, REFRESH_COOKIE_NAME, refreshCookieOptions, JWT_SECRET } from '../config.ts';
import { generateRefreshToken, hashToken } from '../auth/tokens.ts';

export async function registerController(req: Request, res: Response){
    const { username, password } = req.body ?? {}; // const { username } = undefined throws TypeError
    const result = validateRegister(username, password);
    if (result instanceof Error){
        return res.status(400).json({message: result.message})
    }
    const {validUsername, validPassword} = result;

    try {
        const hashedPassword = await bcrypt.hash(validPassword, 10) 
        const user = await prisma.user.create({
            data: {
                username: validUsername,
                password: hashedPassword
            }
        })
        const accessToken = await issueTokens(user.id, res);
        res.status(201).json({ token: accessToken });
    }

    catch (err){
        if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
            return res.status(409).json({ message: 'username already taken' }); // syntax for duplicates 409 = http.statusConflict
        }
        if (err instanceof Error){
            console.log(err.message)
        }
        else {
            console.log(String(err))
        }
        res.status(500).json({ message: 'internal server error' });
    }
}

export async function loginController(req: Request, res: Response){
    const { username, password } = req.body ?? {}; 
    const result = validateLogin(username, password);
    if (result instanceof Error){
        return res.status(400).json({message: result.message})
    }
    const {validUsername, validPassword} = result;

    try {
        const user = await prisma.user.findUnique({
            where: {
                username: validUsername,
            }
        })

        if (!user) return res.status(401).json({message: 'invalid username or password'})

        const isValid = await bcrypt.compare(validPassword, user.password)
        if (!isValid) return res.status(401).json({message: 'invalid username or password'})
        const accessToken = await issueTokens(user.id, res);
        res.json({ token: accessToken });

    }
    catch (err){

        if (err instanceof Error){
            console.log(err.message)
        }
        else {
            console.log(String(err))
        }
        res.status(500).json({ message: 'internal server error' });
    }
}


async function issueTokens(userID: number, res: Response) {
    const accessToken = jwt.sign({ id: userID }, JWT_SECRET, { expiresIn: ACCESS_TOKEN_TTL });
    const refreshToken = generateRefreshToken();
    await prisma.refreshToken.create({
        data: {
            tokenHash: hashToken(refreshToken),
            userID,
            expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_MS),
        },
    });
    await cleanupExpiredTokens(userID);

    res.cookie(REFRESH_COOKIE_NAME, refreshToken, refreshCookieOptions);
    return accessToken;
}


export async function refreshController(req: Request, res: Response) {
    const raw = req.cookies?.[REFRESH_COOKIE_NAME];
    if (!raw) return res.status(401).json({ message: 'no refresh token' });

    try {
        const stored = await prisma.refreshToken.findUnique({
            where: { tokenHash: hashToken(raw) },
        });

        // Unknown, expired, or already-used token
        if (!stored || stored.expiresAt < new Date() || stored.revokedAt) {
            // Reuse of a revoked token = likely theft → nuke the whole family
            if (stored?.revokedAt) {
                await prisma.refreshToken.updateMany({
                    where: { userId: stored.userID, revokedAt: null },
                    data: { revokedAt: new Date() },
                });
            }
            res.clearCookie(REFRESH_COOKIE_NAME, refreshCookieOptions);
            return res.status(401).json({ message: 'invalid refresh token' });
        }

        // Rotate: revoke old, issue new
        const newRaw = generateRefreshToken();
        await prisma.$transaction([
            prisma.refreshToken.update({
                where: { id: stored.id },
                data: { revokedAt: new Date() },
            }),
            prisma.refreshToken.create({
                data: {
                    tokenHash: hashToken(newRaw),
                    userID: stored.userID,
                    expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_MS),
                },
            }),
        ]);
        await cleanupExpiredTokens(stored.userID);


        const accessToken = jwt.sign({ id: stored.userID }, JWT_SECRET, { expiresIn: ACCESS_TOKEN_TTL });
        res.cookie(REFRESH_COOKIE_NAME, newRaw, refreshCookieOptions);
        res.json({ token: accessToken });
    } catch (err) {
        console.error(err instanceof Error ? err.message : String(err));
        res.status(500).json({ message: 'internal server error' });
    }
}

export async function logoutController(req: Request, res: Response) {
    const raw = req.cookies?.[REFRESH_COOKIE_NAME];
    if (raw) {
        try {
            await prisma.refreshToken.updateMany({
                where: { tokenHash: hashToken(raw), revokedAt: null },
                data: { revokedAt: new Date() },
            });
        } catch (err) {
            console.error(err instanceof Error ? err.message : String(err));
        }
    }
    res.clearCookie(REFRESH_COOKIE_NAME, refreshCookieOptions);
    res.status(204).end();
}


async function cleanupExpiredTokens(userID: number) {
  await prisma.refreshToken.deleteMany({
    where: {
      userID,
      expiresAt: { lt: new Date() },
    },
  });
}


export async function meController(req: Request, res: Response) {
    try {
        const user = await prisma.user.findUnique({
            where: { id: req.userID },
            select: { id: true, username: true, role: true }, // we wont say password: true cuz revealing that is dumb
        });
        if (!user) return res.status(404).json({ message: 'user not found' });
        res.json(user);
    } catch (err) {
        console.error(err instanceof Error ? err.message : String(err));
        res.status(500).json({ message: 'internal server error' });
    }
}