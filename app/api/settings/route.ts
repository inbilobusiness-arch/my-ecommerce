import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET() {
  try {
    const rows = await prisma.siteSetting.findMany();
    const settings: Record<string, string | number | boolean> = {
      shopName: "Inbilo.com",
      shopPhone: "",
      whatsappNumber: "",
      shopEmail: "",
      shopAddress: "",
      invoiceNote: "ধন্যবাদ আমাদের সাথে থাকার জন্য।",
      deliveryInsideDhaka: 60,
      deliveryOutsideDhaka: 120,
      freeDeliveryMin: 0,
      steadfastApiKey: "",
      steadfastSecretKey: "",
      enableCourierCheck: true,
      fbPixelId: "",
      gtmId: "",
      bkashNumber: "",
      nagadNumber: "",
      announcementText: "",
    };

    for (const row of rows) {
      if (row.key === "enableCourierCheck") {
        settings[row.key] = row.value === "true";
      } else if (["deliveryInsideDhaka", "deliveryOutsideDhaka", "freeDeliveryMin"].includes(row.key)) {
        settings[row.key] = Number(row.value) || 0;
      } else {
        settings[row.key] = row.value;
      }
    }

    return NextResponse.json(settings);
  } catch (error) {
    console.error("Error fetching settings:", error);
    return NextResponse.json({ error: "সেটিংস লোড করতে সমস্যা হয়েছে" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const entries = Object.entries(body);

    await prisma.$transaction(
      entries.map(([key, val]) =>
        prisma.siteSetting.upsert({
          where: { key },
          update: { value: String(val ?? "") },
          create: { key, value: String(val ?? "") },
        })
      )
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error updating settings:", error);
    return NextResponse.json({ error: "সেটিংস সেভ করতে সমস্যা হয়েছে" }, { status: 500 });
  }
}
