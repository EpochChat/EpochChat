/// <reference path="../../packages/types/src/global.d.ts" />

import express from 'express';
import { PrismaClient } from '../generated/prisma';
import { startServer } from './server';
import postgres from 'postgres'
import { createServer } from 'http';
import { Server as SocketIoServer } from 'socket.io';

const PORT = process.env.PORT || 8080;

const app = express();
const server = createServer(app);
const io = new SocketIoServer(server);


const prisma = new PrismaClient();
const psql = postgres(process.env.DATABASE_URL ?? "", {
    publications: 'alltables'
})

app.use(express.json());

export { app, server, io, prisma, psql };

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
