import express from 'express';
import { prisma } from '..';
const router = express.Router();

router.get('/', async (req, res) => {
    const config = await prisma.config.findMany({
        where: {
            Key: {
                in: ["Node-Id", "Auth-AllowSignUp"]
            }
        }
    });

    res.json({
        ...config.reduce((acc, curr) => {
            acc[curr.Key] = curr.Value;
            return acc;
        }, {} as Record<string, string>)
    });
});

export default router;