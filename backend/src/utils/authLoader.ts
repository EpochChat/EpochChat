import { prisma } from "..";
import crypto from 'crypto';
import { UserSelects } from "../constants/Selects";

export async function AuthUser(token?: string) {
    if (!token || token === undefined) return null;

    token = token.split(' ')[token.split(' ').length - 1];

    if(!token) return null;

    const UserToken = await prisma.userToken.findUnique({
        where: {
            Token: token
        },
        include: {
            User: {
                select: UserSelects.PublicInfo
            }
        }
    });

    if (!UserToken || !UserToken.User.Enabled) return null;

    return UserToken.User;
}

export function HashPW(password: string, salt: string) {
    return crypto.createHash('sha256')
        .update(`epoch++${password}${salt}`)
        .digest('hex');
}