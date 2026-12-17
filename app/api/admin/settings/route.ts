import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";

export async function GET() {
  try {
    const settings = await prisma.siteSetting.findMany({
      where: { key: { in: ["shop_name", "shop_phone", "shop_address"] } },
    });

    const map: Record<string, string> = {};
    for (const s of settings) {
      map[s.key] = s.value;
    }

    return NextResponse.json({
      shopName: map.shop_name || "Inbilo.com",
      shopPhone: map.shop_phone || "",
      shopAddress: map.shop_address || "",
    });
  } catch (error) {
    console.error("Settings GET error:", error);
    return NextResponse.json({ error: "সেটিংস লোড করা যায়নি।" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { shopName, shopPhone, shopAddress } = await req.json();

    const entries = [
      { key: "shop_name", value: (shopName ?? "Inbilo.com").trim() },
      { key: "shop_phone", value: (shopPhone ?? "").trim() },
      { key: "shop_address", value: (shopAddress ?? "").trim() },
    ];

    await Promise.all(
      entries.map((entry) =>
        prisma.siteSetting.upsert({
          where: { key: entry.key },
          update: { value: entry.value },
          create: { key: entry.key, value: entry.value },
        })
      )
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Settings POST error:", error);
    return NextResponse.json({ error: "সেটিংস সেভ করা যায়নি।" }, { status: 500 });
  }
}
