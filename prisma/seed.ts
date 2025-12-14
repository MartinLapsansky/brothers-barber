import bcrypt from "bcryptjs";
import {PrismaClient, Role} from "@prisma/client";

const prisma = new PrismaClient()

async function main(){
    const email = process.env.SUPERADMIN_EMAIL
    const password = process.env.SUPERADMIN_PASSWORD

    if (!email || !password) {
        throw new Error("SUPERADMIN_EMAIL and SUPERADMIN_PASSWORD environment variables must be set")
    }

    const existing = await prisma.user.findUnique({where: {email}});

    if (existing){
        return
    }
    const hashed = await bcrypt.hash(password, 10)

    await prisma.user.create({
        data: {
            email,
            password: hashed,
            role: Role.SUPERADMIN,
            name: "SuperAdmin"
        }
    })
}

main().finally(() => {
    prisma.$disconnect()
})