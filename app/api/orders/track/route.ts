import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const query = (searchParams.get("q") || "").trim();

    if (!query) {
      return NextResponse.json(
        { error: "অর্ডার নম্বর অথবা মোবাইল নম্বর লিখুন।" },
        { status: 400 }
      );
    }

    const orders = await prisma.order.findMany({
      where: {
        OR: [
          { orderNumber: query },
          { customerPhone: query },
        ],
      },
      orderBy: { createdAt: "desc" },
      take: 10,
      select: {
        orderNumber: true,
        customerName: true,
        district: true,
        totalAmount: true,
        status: true,
        paymentMethod: true,
        paymentStatus: true,
        createdAt: true,
      },
    });

    if (orders.length === 0) {
      return NextResponse.json(
        { error: "এই নম্বর দিয়ে কোনো অর্ডার পাওয়া যায়নি।" },
        { status: 404 }
      );
    }

    return NextResponse.json({ orders });
  } catch (error) {
    console.error("Track order error:", error);
    return NextResponse.json(
      { error: "অর্ডার খুঁজতে সমস্যা হয়েছে। পরে আবার চেষ্টা করুন।" },
      { status: 500 }
    );
  }
}
