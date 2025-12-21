import bcrypt from "bcryptjs";
import { Role } from "@prisma/client";
import { prisma } from "../src/lib/prisma";

async function main(){
    const email = "ytbtelkac2@gmail.com"
    const password = "martin123"
    const barberName = "Jergi"

    const barberUser = await prisma.user.upsert({
        where: { email },
        update: { role: Role.BARBER, name: barberName },
        create: {
            email,
            password: await bcrypt.hash(password, 10),
            role: Role.BARBER,
            name: barberName,
        },
    });

    // 2) Ensure Barber row linked by userId
    // - najprv skús nájsť podľa userId (jednoznačné)
    let barber = await prisma.barber.findFirst({
        where: { userId: barberUser.id },
    });

    if (!barber) {
        // ak nie je, vytvor
        barber = await prisma.barber.create({
            data: {
                name: barberName,
                userId: barberUser.id, // musí byť UUID z user.id
            },
        });
    } else {
        // voliteľne zosynchronizuj meno
        if (barber.name !== barberName) {
            barber = await prisma.barber.update({
                where: { id: barber.id },
                data: { name: barberName },
            });
        }
    }

    console.log("Barber linked:", {
        userEmail: barberUser.email,
        userId: barberUser.id,
        barberId: barber.id,
        barberName: barber.name,
    });
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });