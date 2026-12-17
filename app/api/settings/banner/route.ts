import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const setting = await prisma.siteSetting.findUnique({
      where: { key: "home_banner" },
    });
    return NextResponse.json({ bannerUrl: setting?.value || "/banner.jpg" });
  } catch (error) {
    return NextResponse.json({ bannerUrl: "/banner.jpg" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { bannerUrl } = await req.json();
    if (!bannerUrl || typeof bannerUrl !== "string") {
      return NextResponse.json({ error: "Invalid image data" }, { status: 400 });
    }

    await prisma.siteSetting.upsert({
      where: { key: "home_banner" },
      update: { value: bannerUrl },
      create: { key: "home_banner", value: bannerUrl },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Banner save error:", error);
    return NextResponse.json({ error: "Failed to save banner" }, { status: 500 });
  }
}
