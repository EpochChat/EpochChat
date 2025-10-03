import express, { Request, Response } from 'express';
import { AuthUser } from '../utils/authLoader';
import { prisma } from '..';
import { logAdminAction } from '../utils/auditTools';
import Joi from 'joi';

const router = express.Router();

router.get('/me', async (req, res) => {
    const token = req.headers.authorization;

    const user = await AuthUser(token);
    if(!user) {
        res.status(401).json({ error: 'Unauthorized' }); 
        return;
    }

    res.json({
        id: user.id,
        username: user.username,
        token: user.token,
        permissions: user.permissions
    });
});

const LoginSchema = Joi.object({
    username: Joi.string().min(3).max(50).required().messages({
        'string.empty': 'Username is required',
        'string.min': 'Username must be at least 3 characters long',
        'string.max': 'Username must not exceed 50 characters',
        'any.required': 'Username is required'
    }),
    password: Joi.string().required().messages({
        'string.empty': 'Password is required',
        'any.required': 'Password is required'
    })
});

router.post('/login', async (req: Request, res: Response) => {
    // Validate request body
    const { error, value } = LoginSchema.validate(req.body);
    if (error) {
        res.status(400).json({ error: error.message });
        return;
    }

    const { username, password } = value;

    await new Promise(r => setTimeout(r, 2500)); // Delay to mitigate brute-force attacks

    const user = await prisma.management_login.findFirst({
        where: {
            username: username,
            password: password
        },
        include: {
            permissions: true
        }
    });
    if(!user || user.password !== password) {
        res.status(401).json({ error: 'Invalid username or password' });
        return;
    }

    if(!user.enabled) {
        res.status(403).json({ error: 'User is disabled' });
        return;
    }

    logAdminAction(user.id, 'Logged in to management panel', 'auth');

    res.json({
        id: user.id,
        username: user.username,
        token: user.token,
        permissions: user.permissions
    });
});

const ChangePasswordSchema = Joi.object({
    currentPassword: Joi.string().required().messages({
        'string.empty': 'Current password is required',
        'any.required': 'Current password is required'
    }),
    newPassword: Joi.string().min(6).required().messages({
        'string.empty': 'New password is required',
        'string.min': 'New password must be at least 6 characters long',
        'any.required': 'New password is required'
    })
});

export default router;