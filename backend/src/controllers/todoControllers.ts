import {type Request, type Response} from "express";
import prisma from "../prismaClient.ts";
import {Prisma} from '../../generated/prisma/client.ts';


export async function getNotes(req: Request, res: Response){
    try{    
        const todos = await prisma.todo.findMany({
            where: {
                userID: req.userID
            }
        })
        res.json(todos) // res.status(200) is the default

    }
    catch(err){
        return res.status(500).json({ message: 'internal server error' });

    } 
}

export async function getNote(req: Request, res: Response){
    const id = Number(req.params.id); 
    if (!Number.isInteger(id)) return res.status(400).json({message: 'invalid id'});
    
    try{
        const todo = await prisma.todo.findFirst({
            where: {
                userID: req.userID,
                id: id,
            }

        }) // findUnique only accepts fields marked @unique / @id. 
        if (!todo) return res.status(404).json({message: 'that todo does not exist'})
// findFirst / findUnique return null if doesn't exist, whereas update and delete PrismaClientKnownRequestError so that is handled later. findMany returns []
        res.json(todo)
    }

    catch(err){
        return res.status(500).json({message: 'internal server error'})

    }
}

export async function createNote(req: Request, res: Response){
    const {task} = req.body ?? {}; // {} is shorthand for const task = req.body.task.

    if (typeof task !== 'string' || task.trim() === '') {
        return res.status(400).json({message: 'task is required'}) // 400 = http.StautsBadRequest
    }
    try{
        const todo = await prisma.todo.create({
            data: {
                task: task.trim(),
                userID: req.userID,
            }
        })
        res.status(201).json(todo)
    }
    catch(err){
        return res.status(500).json({message: 'internal server error'})

    } 
}

export async function updateNote(req: Request, res: Response){
    // unlike my original proposal, this style allows the frontend to send partial updates instead of needing to send everything again
    const { task, completed } = req.body ?? {};

    if (task === undefined && completed === undefined) {
        return res.status(400).json({ message: 'nothing to update' }); // 400 http.StatusBadRequest
    }
    if (task !== undefined && (typeof task !== 'string' || task.trim() === '')) {
        return res.status(400).json({ message: 'task is required' });
    }
    if (completed !== undefined && typeof completed !== 'boolean') {
        return res.status(400).json({ message: 'completed must be a boolean' });
    }

    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ message: 'invalid id' });

    const data: Prisma.TodoUpdateInput = {};
    if (task !== undefined) data.task = task.trim();
    if (completed !== undefined) data.completed = completed;

    try {
        const updated = await prisma.todo.update({
            where: { id, userID: req.userID },
            data,
        });
        res.json(updated);
    } catch (err) {
        if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2025') {
            return res.status(404).json({ message: 'that todo does not exist' });
        }
        return res.status(500).json({ message: 'internal server error' });
    }    
}

export async function deleteNote(req: Request, res: Response){
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({message: 'invalid id'});
    
    try{
        await prisma.todo.delete({
            where: {
                userID: req.userID,
                id: id,
            }
        })
        res.status(204).end() // http.StatusNoContent
        }
    catch(err){
        if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2025') {
            return res.status(404).json({ message: 'that todo does not exist' });
        }
        return res.status(500).json({message: 'internal server error'})
    }
}
