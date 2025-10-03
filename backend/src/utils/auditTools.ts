import { prisma } from "..";

export async function logAdminAction(adminID: number, action: string, category: string, targetID?: number) {
    console.log("Admin Action:", { adminID, action, category, targetID });
    await prisma.management_audit.create({
        data: {
            adminID,
            action,
            category,
            targetID
        }
    });
}
