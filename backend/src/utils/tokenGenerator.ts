import crypto from 'crypto';

export function generateRandomToken(length: number = 256): string {
    return crypto.randomBytes(length).toString('hex');
}