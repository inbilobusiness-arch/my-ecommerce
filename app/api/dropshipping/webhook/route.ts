import { NextResponse } from "next/server";
import { PrismaClient, OrderStatus } from "@prisma/client";

const prisma = new PrismaClient();

// সাপ্লায়ারের পাঠানো যেকোনো স্ট্যাটাসকে আপনার OrderStatus-এ ম্যাপ করা
function mapToOrderStatus(rawStatus: string): OrderStatus | null {
  const s = rawStatus.toLowerCase().trim();
  if (["pending", "on-hold", "unpaid", "placed"].includes(s)) return OrderStatus.PENDING;
  if (["processing", "confirmed", "packed", "preparing"].includes(s)) return OrderStatus.PROCESSING;
  if (["shipped", "in_transit", "in-transit", "dispatched", "courier"].includes(s)) return OrderStatus.SHIPPED;
  if (["delivered", "completed", "done"].includes(s)) return OrderStatus.DELIVERED;
  if (["cancelled", "canceled", "rejected", "failed", "returned"].includes(s)) return OrderStatus.CANCELLED;
  return null;
}

export async function POST(req: Request) {
  try {
    const payload = await req.json();
    console.log("Dropshipping Webhook Received:", JSON.stringify(payload));

    // বিভিন্ন কোম্পানির webhook ফরম্যাট থেকে অর্ডার নম্বর ও স্ট্যাটাস বের করা
    const orderIdentifier =
      payload.orderNumber ||
      payload.order_number ||
      payload.order_id ||
      payload.orderId ||
      payload.invoice ||
      payload.data?.order_number ||
      payload.data?.orderNumber;

    const rawStatus =
      payload.status ||
      payload.order_status ||
      payload.data?.status;

    if (!orderIdentifier || !rawStatus) {
      return NextResponse.json(
        { received: true, updated: false, message: "অর্ডার নম্বর বা স্ট্যাটাস পাওয়া যায়নি।" },
        { status: 200 }
      );
    }

    const mappedStatus = mapToOrderStatus(String(rawStatus));
    if (!mappedStatus) {
      return NextResponse.json(
        { received: true, updated: false, message: `অজানা স্ট্যাটাস: ${rawStatus}` },
        { status: 200 }
      );
    }

    // orderNumber অথবা id দিয়ে ডাটাবেজে অর্ডার খোঁজা
    const existingOrder = await prisma.order.findFirst({
      where: {
        OR: [
          { orderNumber: String(orderIdentifier) },
          { id: String(orderIdentifier) },
        ],
      },
    });

    if (!existingOrder) {
      return NextResponse.json(
        { received: true, updated: false, message: `অর্ডার পাওয়া যায়নি: ${orderIdentifier}` },
        { status: 404 }
      );
    }

    const updatedOrder = await prisma.order.update({
      where: { id: existingOrder.id },
      data: { status: mappedStatus },
    });

    return NextResponse.json({
      received: true,
      updated: true,
      orderNumber: updatedOrder.orderNumber,
      newStatus: updatedOrder.status,
    });
  } catch (error) {
    console.error("Webhook error:", error);
    return NextResponse.json({ error: "Invalid webhook payload" }, { status: 400 });
  }
}

// ব্রাউজার বা সাপ্লায়ার প্যানেল থেকে Webhook URL টেস্ট করার জন্য GET রেসপন্স
export async function GET() {
  return NextResponse.json({
    ok: true,
    message: "Inbilo Dropshipping Webhook endpoint is active!",
  });
}
