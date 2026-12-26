import express from "express";
import authRoutes from "./routes/authRoutes.ts";
import todoRoutes from "./routes/todoRoutes.ts";
import authMiddleware from "./middleware/authMiddleware.ts";
import cookieParser from 'cookie-parser';
import cors from 'cors';

const app = express();
const port = process.env.PORT;

app.use(express.json());
app.use(cookieParser());
app.use(cors({ origin: process.env.CORS_ORIGIN, credentials: true }));

app.use('/auth', authRoutes);
app.use('/todos', authMiddleware,todoRoutes); // authMiddleware must come before todoRoutes, also legal to make authMiddleware in its own app.use

app.use((req, res) => {
    res.status(404).json({ message: 'page not found' });
});

app.listen(port, ()=>{
    console.log("app is listening to port: ", port);
});