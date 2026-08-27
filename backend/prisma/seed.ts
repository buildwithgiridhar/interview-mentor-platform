import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const TOPICS = [
  { name: "Arrays", slug: "arrays" },
  { name: "Strings", slug: "strings" },
  { name: "Linked Lists", slug: "linked-lists" },
  { name: "Trees", slug: "trees" },
  { name: "Graphs", slug: "graphs" },
  { name: "Dynamic Programming", slug: "dynamic-programming" },
  { name: "Sorting & Searching", slug: "sorting-searching" },
  { name: "System Design", slug: "system-design" },
];

async function main() {
  // Upsert so re-running the seed is safe and idempotent — won't blow up
  // with unique constraint errors on a second run.
  for (const topic of TOPICS) {
    await prisma.topic.upsert({
      where: { slug: topic.slug },
      update: {},
      create: topic,
    });
  }
  console.log(`Seeded ${TOPICS.length} topics.`);

  const adminEmail = "admin@example.com";
  const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash("ChangeMe123!", 12);
    await prisma.user.create({
      data: { email: adminEmail, passwordHash, name: "Admin", role: "ADMIN" },
    });
    console.log(`Seeded admin user: ${adminEmail} / ChangeMe123! (change this immediately)`);
  }
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
