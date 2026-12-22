import {type Request, type Response} from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../config.ts";
import prisma from "../prismaClient.ts";
import { Prisma } from '../../generated/prisma/client.ts'; // this isn't my default export prisma but my Prisma namespace
import { validateLogin, validateRegister } from "../validations.ts";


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

        const token = jwt.sign({id: user.id}, JWT_SECRET, {expiresIn: '24h'})
        res.status(201).json({token})
    }

    catch (err){
        if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
            return res.status(409).json({ message: 'username already taken' }); // syntax for duplicates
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
        
        const token = jwt.sign({id: user.id}, JWT_SECRET, {expiresIn: '24h' })
        res.json({token})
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