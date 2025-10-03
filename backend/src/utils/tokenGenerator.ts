import crypto from 'crypto';

export function generateRandomToken(): string {
    return crypto.randomBytes(256).toString('hex');
}