import express, { Request, Response } from 'express';
import { AuthUser, HashPW } from '../utils/authLoader';
import { prisma } from '..';
import Joi from 'joi';
import { generateRandomToken } from '../utils/tokenGenerator';
import { UserSelects } from '../constants/Selects';

const router = express.Router();

router.get('/me', async (req, res) => {
    const token = req.headers.authorization;

    const user = await AuthUser(token);
    if (!user) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
    }

    res.json({
        User: user.User,
        Token: user.Token
    } satisfies EpochChat.Auth.AuthResult);
});

const LoginSchema = Joi.object({
    Username: Joi.string().min(3).max(32).required().lowercase().messages({
        'string.empty': 'Username is required',
        'string.min': 'Username must be at least 3 characters long',
        'string.max': 'Username must not exceed 32 characters',
        'any.required': 'Username is required'
    }),
    Password: Joi.string().required().messages({
        'string.empty': 'Password is required',
        'any.required': 'Password is required'
    }),
    Device: Joi.object({
        Name: Joi.string().required().min(3).max(64),
        Type: Joi.string().required().valid("Web")
    }).required()
});

router.post('/login', async (req: Request, res: Response) => {
    const { error, value } = LoginSchema.validate(req.body);
    if (error) {
        res.status(400).json({ error: error.message });
        return;
    }

    const { Username, Password, Device } = value;

    await new Promise(r => setTimeout(r, 2500));

    const User = await prisma.user.findFirst({
        where: {
            Username
        }
    });

    if (!User || User.Password !== HashPW(Password, User.PasswordSalt)) {
        res.status(401).json({ error: 'Invalid username or password' });
        return;
    }

    if (!User.Enabled) {
        res.status(403).json({ error: 'User is disabled' });
        return;
    }

    const UserToken = await prisma.userToken.create({
        data: {
            UserId: User.Id,
            Token: generateRandomToken(),

            DeviceName: Device.Name,
            DeviceType: Device.Type
        }
    })

    res.json({
        User: {
            Id: User.Id,
            Username: User.Username,
            DisplayName: User.DisplayName,

            Enabled: User.Enabled,
            IsNodeAdmin: User.IsNodeAdmin,

            CreatedAt: User.CreatedAt
        },
        Token: UserToken
    } satisfies EpochChat.Auth.AuthResult);
});

const SignupSchema = Joi.object({
    Username: Joi.string().min(3).max(32).required().lowercase().messages({
        'string.empty': 'Username is required',
        'string.min': 'Username must be at least 3 characters long',
        'string.max': 'Username must not exceed 32 characters',
        'any.required': 'Username is required'
    }),
    Password: Joi.string().required().messages({
        'string.empty': 'Password is required',
        'any.required': 'Password is required'
    }),
    Device: Joi.object({
        Name: Joi.string().required().min(3).max(64),
        Type: Joi.string().required().valid("Web")
    }).required()
});
router.post('/signup', async (req, res) => {
    const { error, value } = SignupSchema.validate(req.body);
    if (error) {
        res.status(400).json({ error: error.message });
        return;
    }

    const { Username, Password, Device } = value;

    await new Promise(r => setTimeout(r, 2500));

    const existingUser = await prisma.user.findFirst({
        where: {
            Username
        }
    });

    if (existingUser) {
        res.status(409).json({ error: 'Username is already taken' });
        return;
    }

    const Salt = generateRandomToken(64);

    const newUser = await prisma.user.create({
        data: {
            Username,
            Password: HashPW(Password, Salt),
            PasswordSalt: Salt,
            DisplayName: Username.charAt(0).toUpperCase() + Username.slice(1),
            UserToken: {
                create: {
                    Token: generateRandomToken(),
                    DeviceName: Device.Name,
                    DeviceType: Device.Type
                }
            }
        },
        include: { UserToken: true }
    });

    res.json({
        User: {
            Id: newUser.Id,
            Username: newUser.Username,
            DisplayName: newUser.DisplayName,

            Enabled: newUser.Enabled,
            IsNodeAdmin: newUser.IsNodeAdmin,
            
            CreatedAt: newUser.CreatedAt
        },
        Token: newUser.UserToken[0]
    } satisfies EpochChat.Auth.AuthResult);
});

export default router;