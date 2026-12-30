export const dynamic = "force-dynamic";
import Link from "next/link";
import { prisma } from "../../../lib/prisma";
import OrderStatusSelect from "./OrderStatusSelect";
import CourierCheckButton from "./CourierCheckButton";
import PrintInvoiceButton from "./PrintInvoiceButton";
import SendToSupplierButton from "./SendToSupplierButton";

export default async function AdminOrdersPage() {
  const [orders, settings] = await Promise.all([
    prisma.order.findMany({
      include: {
        items: {
          include: { product: true },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.siteSetting.findMany({
      where: { key: { in: ["shop_name", "shop_phone", "shop_address"] } },
    }),
  ]);

  const settingMap: Record<string, string> = {};
  for (const s of settings) {
    settingMap[s.key] = s.value;
  }

  const shopInfo = {
    name: settingMap.shop_name || "Inbilo.com",
    phone: settingMap.shop_phone || "",
    address: settingMap.shop_address || "",
  };

  return (
    <div className="max-w-6xl mx-auto p-6 mt-8 text-gray-800">
      <div className="flex flex-wrap justify-between items-center mb-6 border-b pb-4 gap-3">
        <div>
          <h1 className="text-2xl font-bold">কাস্টমার অর্ডার তালিকা ({orders.length}টি)</h1>
          <p className="text-sm text-gray-500">অর্ডার CONFIRMED করলে অটোমেটিক প্রোডাক্টের স্টক কমে যাবে</p>
        </div>
        <div className="flex items-center gap-4 text-sm font-medium">
          <Link href="/admin/settings" className="px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-800">
            ⚙️ ইনভয়েস সেটিংস
          </Link>
          <Link href="/admin/products" className="text-blue-600 hover:underline">
            ← প্রোডাক্ট তালিকায় ফিরুন
          </Link>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white p-10 rounded-xl shadow-sm border text-center text-gray-500">
          এখনো কোনো অর্ডার আসেনি।
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="bg-white p-5 rounded-xl shadow-sm border">
              <div className="flex flex-wrap justify-between items-center border-b pb-3 mb-3 gap-2">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-bold text-lg text-blue-600">{order.orderNumber}</span>
                  <OrderStatusSelect orderId={order.id} currentStatus={order.status} />
                  <PrintInvoiceButton
                    shopInfo={shopInfo}
                    order={{
                      orderNumber: order.orderNumber,
                      customerName: order.customerName,
                      customerPhone: order.customerPhone,
                      shippingAddress: order.shippingAddress,
                      district: order.district,
                      totalAmount: Number(order.totalAmount),
                      status: order.status,
                      createdAt: order.createdAt.toISOString(),
                      items: order.items.map((item) => ({
                        productName: item.productName,
                        quantity: item.quantity,
                        price: Number(item.price),
                      })),
                    }}
                  />
                  <SendToSupplierButton
                    orderId={order.id}
                    orderNumber={order.orderNumber}
                    customerName={order.customerName}
                    customerPhone={order.customerPhone}
                    shippingAddress={order.shippingAddress}
                    district={order.district}
                    items={order.items.map((item) => ({
                      productName: item.productName,
                      quantity: item.quantity,
                      price: Number(item.price),
                    }))}
                  />
                </div>
                <div className="font-bold text-lg">মোট বিল: ৳{Number(order.totalAmount)}</div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <p><strong>কাস্টমার:</strong> {order.customerName}</p>
                  <p className="flex flex-wrap items-center gap-y-1 mt-1">
                    <strong>মোবাইল:</strong>&nbsp;{order.customerPhone}
                    <CourierCheckButton phone={order.customerPhone} />
                  </p>
                  <p className="mt-1"><strong>ঠিকানা:</strong> {order.shippingAddress} ({order.district})</p>
                </div>
                <div>
                  <p className="font-semibold mb-1">অর্ডারকৃত পণ্যসমূহ:</p>
                  <ul className="list-disc list-inside text-gray-600">
                    {order.items.map((item) => (
                      <li key={item.id}>
                        {item.productName} × {item.quantity}টি (৳{Number(item.price)})
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
