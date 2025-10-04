import { prisma } from "..";
import { v7 as uuidv7 } from 'uuid';
import { generateRandomToken } from "./tokenGenerator";
import { HashPW, HashString } from "./authLoader";

export async function Init() {

    // Initialize database connections
    await prisma.$connect();
    try {
        await prisma.$executeRaw`CREATE PUBLICATION alltables FOR ALL TABLES`;
    } catch (error: any) {
        // Publication already exists, ignore the error
        if (!error.message?.includes('already exists')) {
            throw error;
        }
    }

    console.log("Start Database checks: ")

    process.stdout.write("\n")

    process.stdout.write("Node-Id: ")
    await prisma.config.upsert({
        where: {
            Key: "Node-Id",
        },
        create: {
            Key: "Node-Id",
            Value: uuidv7()
        },
        update: {}
    })
    process.stdout.write("OK \n")

    process.stdout.write("Auth-AllowSignUp: ")
    await prisma.config.upsert({
        where: {
            Key: "Auth-AllowSignUp",
        },
        create: {
            Key: "Auth-AllowSignUp",
            Value: "false"
        },
        update: {}
    })
    process.stdout.write("OK \n")

    process.stdout.write("NodeAdmin Present: ")
    if ((await prisma.user.count({
        where: {
            IsNodeAdmin: true
        }
    })) === 0) {
        const Salt = generateRandomToken(64);
        const Password = generateRandomToken(8);

        const NewUser = await prisma.user.create({
            data: {
                Username: generateRandomToken(4),
                DisplayName: "EpochChat Admin",
                Password: HashPW(HashString(`epoch++${Password}++epoch`), Salt),
                PasswordSalt: Salt,
                IsNodeAdmin: true
            }
        })

        console.log("\n --- New Admin User Created ---")

        console.log(`Username: ${NewUser.Username}@this-node-domain.com`)
        console.log(`Password: ${Password}`)

        console.log("--- New Admin User Created ---")
        console.log("These credentails will not be shown again.")
    } else {
        process.stdout.write("OK \n")
    }

    process.stdout.write("\n")
    console.log("Database checks complete.")
}