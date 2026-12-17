"use client";

interface InvoiceItem {
  productName: string;
  quantity: number;
  price: number;
}

interface InvoiceOrder {
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  shippingAddress: string;
  district: string;
  totalAmount: number;
  status: string;
  createdAt: string;
  items: InvoiceItem[];
}

interface ShopInfo {
  name: string;
  phone: string;
  address: string;
}

export default function PrintInvoiceButton({
  order,
  shopInfo,
}: {
  order: InvoiceOrder;
  shopInfo: ShopInfo;
}) {
  const handlePrint = () => {
    const printWindow = window.open("", "_blank", "width=800,height=900");
    if (!printWindow) {
      alert("পপ-আপ ব্লক করা আছে! অনুগ্রহ করে ব্রাউজারে পপ-আপ অনুমতি দিন।");
      return;
    }

    const itemsRows = order.items
      .map(
        (item, index) => `
        <tr>
          <td style="padding: 10px; border-bottom: 1px solid #e5e7eb;">${index + 1}</td>
          <td style="padding: 10px; border-bottom: 1px solid #e5e7eb;">${item.productName}</td>
          <td style="padding: 10px; border-bottom: 1px solid #e5e7eb; text-align: center;">${item.quantity}</td>
          <td style="padding: 10px; border-bottom: 1px solid #e5e7eb; text-align: right;">৳${item.price}</td>
          <td style="padding: 10px; border-bottom: 1px solid #e5e7eb; text-align: right;">৳${item.price * item.quantity}</td>
        </tr>
      `
      )
      .join("");

    const formattedDate = new Date(order.createdAt).toLocaleDateString("bn-BD", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    const html = `
      <!DOCTYPE html>
      <html lang="bn">
      <head>
        <meta charset="UTF-8" />
        <title>Invoice - ${order.orderNumber}</title>
        <style>
          body { font-family: Arial, sans-serif; color: #1f2937; padding: 30px; max-width: 720px; margin: 0 auto; }
          .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #2563eb; padding-bottom: 16px; margin-bottom: 20px; }
          .brand { font-size: 26px; font-weight: bold; color: #1d4ed8; margin: 0; }
          .shop-info { margin: 4px 0 0; font-size: 13px; color: #4b5563; line-height: 1.5; }
          .meta { text-align: right; font-size: 14px; line-height: 1.6; }
          .customer-box { background: #f9fafb; padding: 14px 18px; border-radius: 8px; border: 1px solid #e5e7eb; margin-bottom: 24px; font-size: 14px; line-height: 1.7; }
          table { width: 100%; border-collapse: collapse; font-size: 14px; margin-bottom: 20px; }
          th { background: #f3f4f6; padding: 10px; text-align: left; border-bottom: 2px solid #d1d5db; }
          .total-row { text-align: right; font-size: 18px; font-weight: bold; padding-top: 10px; color: #111827; }
          .footer { margin-top: 40px; text-align: center; font-size: 12px; color: #6b7280; border-top: 1px dashed #d1d5db; padding-top: 14px; }
          @media print {
            body { padding: 10px; }
            button { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <h1 class="brand">${shopInfo.name}</h1>
            <p class="shop-info">
              অনলাইন শপিং ইনভয়েস<br/>
              ${shopInfo.address ? `<strong>ঠিকানা:</strong> ${shopInfo.address}<br/>` : ""}
              ${shopInfo.phone ? `<strong>মোবাইল:</strong> ${shopInfo.phone}` : ""}
            </p>
          </div>
          <div class="meta">
            <div><strong>অর্ডার নম্বর:</strong> ${order.orderNumber}</div>
            <div><strong>তারিখ:</strong> ${formattedDate}</div>
            <div><strong>স্ট্যাটাস:</strong> ${order.status}</div>
          </div>
        </div>

        <div class="customer-box">
          <div><strong>কাস্টমারের নাম:</strong> ${order.customerName}</div>
          <div><strong>মোবাইল নম্বর:</strong> ${order.customerPhone}</div>
          <div><strong>ঠিকানা:</strong> ${order.shippingAddress}, ${order.district}</div>
        </div>

        <table>
          <thead>
            <tr>
              <th style="width: 40px;">#</th>
              <th>পণ্যের নাম</th>
              <th style="text-align: center; width: 80px;">পরিমাণ</th>
              <th style="text-align: right; width: 100px;">একক মূল্য</th>
              <th style="text-align: right; width: 110px;">মোট</th>
            </tr>
          </thead>
          <tbody>
            ${itemsRows}
          </tbody>
        </table>

        <div class="total-row">
          সর্বমোট বিল (ডেলিভারি চার্জসহ): ৳${order.totalAmount}
        </div>

        <div class="footer">
          ${shopInfo.name} থেকে কেনাকাটা করার জন্য আন্তরিক ধন্যবাদ!
          ${shopInfo.phone ? `<br/>যেকোনো প্রয়োজনে কল করুন: ${shopInfo.phone}` : ""}
        </div>

        <script>
          window.onload = function() {
            window.print();
          };
        </script>
      </body>
      </html>
    `;

    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();
  };

  return (
    <button
      type="button"
      onClick={handlePrint}
      className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition"
    >
      🖨️ ইনভয়েস প্রিন্ট
    </button>
  );
}
