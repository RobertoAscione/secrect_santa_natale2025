const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcrypt");

const prisma = new PrismaClient();

async function main() {
  // 1. Gruppo "Natale 2025"
  let group = await prisma.group.findFirst({
    where: { name: "Natale 2025", year: 2025 },
  });

  if (!group) {
    group = await prisma.group.create({
      data: {
        name: "Natale 2025",
        year: 2025,
      },
    });
  }

  // 2. Famiglie
  const familyNames = ["Famiglia A", "Famiglia B"];

  const families = [];
  for (const name of familyNames) {
    let family = await prisma.family.findFirst({
      where: {
        name,
        groupId: group.id,
      },
    });

    if (!family) {
      family = await prisma.family.create({
        data: {
          name,
          groupId: group.id,
        },
      });
    }

    families.push(family);
  }

  // 3. Utente admin
  const adminEmail = "admin@secretsanta.local";
  let admin = await prisma.user.findUnique({
    where: { email: adminEmail },
  });

  if (!admin) {
    const passwordHash = await bcrypt.hash("admin123", 10);

    admin = await prisma.user.create({
      data: {
        name: "Admin",
        email: adminEmail,
        passwordHash,
        role: "ADMIN",
        groupId: group.id,
        familyId: families[0].id, // lo mettiamo nella prima famiglia
      },
    });
  }

  console.log("Seed completata ✅");
  console.log("Credenziali admin:");
  console.log("  email:    ", adminEmail);
  console.log("  password: ", "admin123");
  console.log("Gruppo id:", group.id);
  console.log(
    "Famiglie:",
    families.map((f) => `${f.id} - ${f.name}`).join(", ")
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
