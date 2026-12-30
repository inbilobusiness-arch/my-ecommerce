import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      orderId,
      supplierId,
      external_order_id,
      shipping_name,
      shipping_phone,
      shipping_address,
      district_id,
      thana_id,
      shipping_charge,
      adv_charge,
      discount_amount,
      reseller_note,
      cart_items,
    } = body;

    if (!orderId || !shipping_name || !shipping_phone || !shipping_address) {
      return NextResponse.json(
        { error: "প্রয়োজনীয় তথ্য (নাম, ফোন, ঠিকানা) অসম্পূর্ণ।" },
        { status: 400 }
      );
    }

    const supplierSetting = await prisma.siteSetting.findUnique({
      where: { key: "dropshipping_suppliers" },
    });

    let token = "";
    let baseUrl = "";
    let supplierName = "Supplier";

    if (supplierSetting?.value) {
      try {
        const suppliers = JSON.parse(supplierSetting.value);
        if (Array.isArray(suppliers) && suppliers.length > 0) {
          const selected =
            (supplierId && suppliers.find((s: { id?: string }) => s.id === supplierId)) ||
            suppliers.find((s: { name?: string }) =>
              s.name?.toLowerCase().includes("dropbazar")
            ) ||
            suppliers[0];

          if (selected) {
            token = selected.token || "";
            supplierName = selected.name || "Supplier";
            baseUrl = (selected.apiUrl || "")
              .replace(/\/products\/?.*$/i, "")
              .replace(/\/$/, "");
          }
        }
      } catch {
        // ignore JSON parse error
      }
    }

    if (!baseUrl || !token) {
      return NextResponse.json(
        { error: "সিলেক্ট করা সাপ্লায়ারের API URL বা টোকেন পাওয়া যায়নি। /admin/dropshipping চেক করুন।" },
        { status: 400 }
      );
    }

    const payload = {
      external_order_id: external_order_id || orderId,
      shipping_name,
      shipping_phone,
      shipping_address,
      district_id: Number(district_id || 1),
      thana_id: Number(thana_id || 1),
      shipping_charge: Number(shipping_charge ?? 100),
      adv_charge: Number(adv_charge ?? 0),
      discount_amount: Number(discount_amount ?? 0),
      reseller_note: reseller_note || "Call before delivery",
      cart_items: Array.isArray(cart_items) ? cart_items : [],
    };

    const res = await fetch(`${baseUrl}/orders`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: token.startsWith("Bearer ") ? token : `Bearer ${token}`,
        "x-api-key": token,
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      return NextResponse.json(
        {
          error: data?.message || data?.error || `${supplierName} অর্ডারটি গ্রহণ করেনি।`,
          details: data,
        },
        { status: res.status }
      );
    }

    const existingOrder = await prisma.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });

    if (existingOrder && existingOrder.status === "PENDING") {
      await prisma.order.update({
        where: { id: orderId },
        data: { status: "CONFIRMED" },
      });

      for (const item of existingOrder.items) {
        await prisma.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        });
      }
    }

    return NextResponse.json({
      success: true,
      supplierName,
      response: data,
    });
  } catch (error) {
    console.error("Send order to supplier error:", error);
    return NextResponse.json(
      { error: "সার্ভার এরর: সাপ্লায়ারে অর্ডার পাঠানো যায়নি।" },
      { status: 500 }
    );
  }
}
