import {PrismaClient, User} from "@prisma/client";
import { Decimal } from "@prisma/client/runtime/library";
import {randomInt} from "node:crypto";
import {compare, hash} from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // Seed Users
  const users = [
        {
            name: "Julius Konge",
            email: "julius@test.com",
            password: await hash("1234", 5),
            phone_number: "12345678",
            birthdate: new Date()
        },
      {
          name: "Peter Nielsen",
          email: "peter@test.com",
          password: await hash("1234", 5),
          phone_number: "20481124",
          birthdate: new Date()
      },
      {
          name: "Bastian Gregersen",
          email: "bastian@test.com",
          password: await hash("1234", 5),
          phone_number: "23456789",
          birthdate: new Date()
      },
      {
          name: "Nicolai Skoda",
          email: "nicolai@test.com",
          password: await hash("1234", 5),
          phone_number: "34567890",
          birthdate: new Date()
      },
      {
          name: "Mille Jakobsen",
          email: "mille@test.com",
          password: await hash("1234", 5),
          phone_number: "45678901",
          birthdate: new Date()
      },
      {
          name: "Marie Juhl",
          email: "marie@test.com",
          password: await hash("1234", 5),
          phone_number: "56789012",
          birthdate: new Date()
      },
      ]

    await prisma.user.createMany({data: users})


}


main()
  .then(async () => {
    console.log("✅ Seed complete");
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error("❌ Seed failed", e);
    await prisma.$disconnect();
    process.exit(1);
  });
