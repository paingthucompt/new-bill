import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("password123!", 12);

  await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: {
      email: "admin@example.com",
      name: "Admin",
      password: passwordHash,
      role: Role.ADMIN,
    },
  });

  await prisma.user.upsert({
    where: { email: "staff@example.com" },
    update: {},
    create: {
      email: "staff@example.com",
      name: "Staff",
      password: passwordHash,
      role: Role.STAFF,
    },
  });

  const clients = await prisma.$transaction(
    [
      {
        name: "Lotus Media",
        feePercent: 5.0,
        currencyPreference: "THB",
        notes: "billing@lotusmedia.com",
      },
      {
        name: "Yangon Creators",
        feePercent: 8.0,
        currencyPreference: "MMK",
        fixedFeeTHB: 5000,
      },
      {
        name: "Bangkok Studios",
        feePercent: 10.0,
        currencyPreference: "THB",
      },
    ].map((client) =>
      prisma.client.upsert({
        where: { name: client.name },
        update: {},
        create: {
          name: client.name,
          feePercent: client.feePercent,
          currencyPreference: client.currencyPreference as any,
          fixedFeeTHB: client.fixedFeeTHB ?? null,
          phone: "+66 1234 5678",
          city: "Bangkok",
          country: "Thailand",
          notes: client.notes,
        },
      })
    )
  );

  await prisma.exchangeRate.upsert({
    where: { asOfDate: new Date("2024-01-01") },
    update: {},
    create: {
      asOfDate: new Date("2024-01-01"),
      thbToMmk: 37.25,
    },
  });

  const [lotus] = clients;

  if (lotus) {
    await prisma.payout.createMany({
      data: [
        {
          clientId: lotus.id,
          source: "Facebook",
          period: "2024-01",
          grossTHB: 150000,
          grossUSD: 4000,
          referenceId: "FB-2024-01-LOT",
        },
        {
          clientId: lotus.id,
          source: "YouTube",
          period: "2024-01",
          grossTHB: 50000,
          grossUSD: 1500,
          referenceId: "YT-2024-01-LOT",
        },
      ],
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
