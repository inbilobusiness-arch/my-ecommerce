import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { customerName, customerPhone, address, city, shippingCost, items, subtotal } = body;

    if (!customerName || !customerPhone || !address || !items || items.length === 0) {
      return NextResponse.json({ error: "সব আবশ্যক তথ্য পূরণ করুন" }, { status: 400 });
    }

    const totalAmount = Number(subtotal) + Number(shippingCost || 0);
    const orderNumber = `ORD-${Date.now().toString().slice(-6)}`;

    const order = await prisma.order.create({
      data: {
        orderNumber,
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        shippingAddress: address.trim(),
        district: city || "Dhaka",
        subTotal: Number(subtotal),
        shippingCost: Number(shippingCost || 0),
        totalAmount,
        paymentMethod: "COD",
        items: {
          create: items.map((item: { id: string; name: string; quantity: number; price: number }) => ({
            productId: item.id,
            productName: item.name,
            quantity: Number(item.quantity),
            price: Number(item.price),
          })),
        },
      },
    });

    return NextResponse.json({ success: true, order }, { status: 201 });
  } catch (error: unknown) {
    const raw = error instanceof Error ? error.message : "Unknown error";
    const cleanLine = raw.split("\n").filter(Boolean).slice(-3).join(" | ");
    console.error("Order Create Error:", raw);
    return NextResponse.json({ error: cleanLine }, { status: 500 });
  }
}
