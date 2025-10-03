import { Prisma } from "../../generated/prisma";

export const UserSelects = {
    PublicInfo: {
        Id: true,
        Username: true,
        Enabled: true,

        IsNodeAdmin: true,

        CreatedAt: true
    } satisfies Prisma.UserSelectScalar
}