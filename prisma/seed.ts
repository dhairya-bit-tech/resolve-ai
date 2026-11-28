import { PrismaClient, UserRole, KnowledgeSourceType, ApprovalStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("[Seed] Starting ResolveAI database seed...");

  // 1. Seed Administrative & Reviewer Users
  const passwordHash = await bcrypt.hash("ResolveAI@2026", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@resolveai.in" },
    update: {},
    create: {
      name: "Super Admin",
      email: "admin@resolveai.in",
      passwordHash,
      role: UserRole.ADMIN,
      emailVerified: true,
    },
  });

  const reviewer = await prisma.user.upsert({
    where: { email: "reviewer@resolveai.in" },
    update: {},
    create: {
      name: "Support Reviewer",
      email: "reviewer@resolveai.in",
      passwordHash,
      role: UserRole.SUPPORT_REVIEWER,
      emailVerified: true,
    },
  });

  const consumer = await prisma.user.upsert({
    where: { email: "consumer@example.com" },
    update: {},
    create: {
      name: "Rajesh Kumar",
      email: "consumer@example.com",
      passwordHash,
      role: UserRole.CONSUMER,
      emailVerified: true,
    },
  });

  console.log(`[Seed] Seeded Users: Admin (${admin.email}), Reviewer (${reviewer.email}), Consumer (${consumer.email})`);

  // 2. Seed Official Grounded Knowledge Sources (Consumer Protection Act 2019, India)
  const cpaSource = await prisma.knowledgeSource.create({
    data: {
      title: "Consumer Protection Act, 2019 (Act No. 35 of 2019)",
      sourceUrl: "https://consumeraffairs.nic.in/acts-and-rules/consumer-protection",
      sourceType: KnowledgeSourceType.STATUTE,
      description: "An Act to provide for protection of the interests of consumers and for the establishment of authorities for timely and effective administration and settlement of consumers' disputes and for matters connected therewith or incidental thereto.",
      approvalStatus: ApprovalStatus.APPROVED,
      lastIngestedAt: new Date(),
    },
  });

  const ecommRules = await prisma.knowledgeSource.create({
    data: {
      title: "Consumer Protection (E-Commerce) Rules, 2020",
      sourceUrl: "https://consumeraffairs.nic.in/e-commerce-rules",
      sourceType: KnowledgeSourceType.REGULATION,
      description: "Mandatory guidelines for marketplace and inventory e-commerce entities in India, including duties regarding refunds, cancellations, customer grievance redressal, and seller transparency.",
      approvalStatus: ApprovalStatus.APPROVED,
      lastIngestedAt: new Date(),
    },
  });

  console.log(`[Seed] Seeded Approved Knowledge Sources: ${cpaSource.title}, ${ecommRules.title}`);
  console.log("[Seed] Completed database seed successfully.");
}

main()
  .catch((e) => {
    console.error("[Seed Error]", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
