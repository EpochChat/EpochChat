import express from 'express';
import { PrismaClient } from '../generated/prisma';
import { startServer } from './server';

const app = express();
const PORT = process.env.PORT || 80;

const prisma = new PrismaClient();

app.use(express.json());

export { app, prisma };

startServer(PORT).catch((err) => {
    console.error('Error starting server:', err);
    process.exit(1);
});

setInterval(async () => {
    try {
        await prisma.userToken.deleteMany({
            where: {
                CreatedAt: {
                    lt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000) // 90 days ago
                }
            }
        });
        console.log('Old user tokens cleaned up');
    } catch (error) {
        console.error('Error during periodic task:', error);
    }
}, 1000 * 60 * 60 * 24); // Every day
