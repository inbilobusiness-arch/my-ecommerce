import { NextResponse } from "next/server";
import { prisma } from "../../../../../lib/prisma";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { status } = await req.json();

    const existingOrder = await prisma.order.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!existingOrder) {
      return NextResponse.json({ error: "অর্ডার পাওয়া যায়নি" }, { status: 404 });
    }

    const oldStatus = existingOrder.status;

    // অর্ডার স্ট্যাটাস আপডেট
    const updatedOrder = await prisma.order.update({
      where: { id },
      data: { status },
    });

    // PENDING থেকে প্রথমবার CONFIRMED হলে স্টক কমানো
    if (oldStatus === "PENDING" && status === "CONFIRMED") {
      for (const item of existingOrder.items) {
        await prisma.product.update({
          where: { id: item.productId },
          data: {
            stock: { decrement: item.quantity },
          },
        });
      }
    }

    // CONFIRMED বা SHIPPED অবস্থা থেকে CANCELLED হলে স্টক ফেরত দেওয়া
    if ((oldStatus === "CONFIRMED" || oldStatus === "SHIPPED") && status === "CANCELLED") {
      for (const item of existingOrder.items) {
        await prisma.product.update({
          where: { id: item.productId },
          data: {
            stock: { increment: item.quantity },
          },
        });
      }
    }

    return NextResponse.json({ success: true, order: updatedOrder });
  } catch (error) {
    console.error("Order Status Update Error:", error);
    return NextResponse.json({ error: "স্ট্যাটাস আপডেট করা যায়নি" }, { status: 500 });
  }
}
