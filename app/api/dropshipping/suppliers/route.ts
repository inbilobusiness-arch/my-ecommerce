import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const SETTING_KEY = "dropshipping_suppliers";

export async function GET() {
  try {
    const row = await prisma.siteSetting.findUnique({ where: { key: SETTING_KEY } });
    const suppliers = row ? JSON.parse(row.value) : [];
    return NextResponse.json({ suppliers });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "সাপ্লায়ার লোড করতে সমস্যা হয়েছে" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { suppliers } = await req.json();
    await prisma.siteSetting.upsert({
      where: { key: SETTING_KEY },
      update: { value: JSON.stringify(suppliers || []) },
      create: { key: SETTING_KEY, value: JSON.stringify(suppliers || []) },
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "সাপ্লায়ার সেভ করতে সমস্যা হয়েছে" }, { status: 500 });
  }
}
