import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, Role } from "../src/generated/prisma/client";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL belum di-set di file .env");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  const adminEmail = (process.env.ADMIN_EMAIL || "admin@mizzuna.id").trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "admin123";
  const adminName = process.env.ADMIN_NAME || "Admin Mizzuna";

  const passwordHash = await bcrypt.hash(adminPassword, 12);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      name: adminName,
      passwordHash,
      role: Role.ADMIN,
      isActive: true,
    },
    create: {
      email: adminEmail,
      name: adminName,
      passwordHash,
      role: Role.ADMIN,
      isActive: true,
    },
  });

  const existingProfile = await prisma.websiteProfile.findUnique({
    where: { id: "default" },
    include: { links: true },
  });

  if (!existingProfile) {
    await prisma.websiteProfile.create({
      data: {
        id: "default",
        displayName: "Mizzuna",
        username: "@mizzuna.id",
        bio: "Solusi internet dan layanan digital.",
        sectionTitle: "Tautan Resmi Mizzuna",
        avatarUrl: "/images/logo-icon.png",
        theme: "light",
        socialLinks: [
          { key: "discord", label: "Discord", url: "", isVisible: false },
          { key: "email", label: "Email", url: "info@mizzuna.id", isVisible: true },
          { key: "whatsapp", label: "WhatsApp", url: "", isVisible: false },
          { key: "telegram", label: "Telegram", url: "", isVisible: false },
          { key: "tiktok", label: "TikTok", url: "", isVisible: false },
          { key: "youtube", label: "YouTube", url: "", isVisible: false },
          { key: "instagram", label: "Instagram", url: "", isVisible: false },
        ],
        links: {
          create: [
            {
              title: "Website Utama",
              url: "/",
              icon: "globe",
              isActive: true,
              order: 1,
            },
            {
              title: "Portal Admin",
              url: "/portal/login",
              icon: "shield",
              isActive: true,
              order: 2,
            },
          ],
        },
      },
    });
  }

  console.log(`Seed selesai:`);
  console.log(`- Admin account: ${admin.email} (role: ${admin.role})`);
  console.log(`- Default website profile: ready`);
}

main()
  .catch((err) => {
    console.error("Gagal menjalankan seed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
