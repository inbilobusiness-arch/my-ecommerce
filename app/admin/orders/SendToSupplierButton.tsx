"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface Supplier {
  id: string;
  name: string;
  apiUrl: string;
}

interface LocationItem {
  id: string;
  name: string;
}

interface OrderItemInput {
  productName: string;
  quantity: number;
  price: number;
}

interface Props {
  orderId: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  shippingAddress: string;
  district: string;
  items: OrderItemInput[];
}

export default function SendToSupplierButton({
  orderId,
  orderNumber,
  customerName,
  customerPhone,
  shippingAddress,
  district,
  items,
}: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [selectedSupplierId, setSelectedSupplierId] = useState("");
  const [districts, setDistricts] = useState<LocationItem[]>([]);
  const [thanas, setThanas] = useState<LocationItem[]>([]);
  const [districtId, setDistrictId] = useState("");
  const [thanaId, setThanaId] = useState("");
  const [loadingDistricts, setLoadingDistricts] = useState(false);
  const [loadingThanas, setLoadingThanas] = useState(false);
  const [shippingCharge, setShippingCharge] = useState("100");
  const [advCharge, setAdvCharge] = useState("0");
  const [discountAmount, setDiscountAmount] = useState("0");
  const [note, setNote] = useState("Call before delivery");
  const [cartItems, setCartItems] = useState(
    items.map((item) => ({
      name: item.productName,
      product_id: "",
      quantity: item.quantity,
      retail_price: item.price,
    }))
  );
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  // লাইভ বিল হিসাব
  const productsSubtotal = cartItems.reduce(
    (sum, ci) => sum + Number(ci.quantity || 0) * Number(ci.retail_price || 0),
    0
  );
  const deliveryNum = Number(shippingCharge || 0);
  const discountNum = Number(discountAmount || 0);
  const advanceNum = Number(advCharge || 0);
  const grandTotal = productsSubtotal + deliveryNum - discountNum - advanceNum;

  const findBestMatchId = (list: LocationItem[], textToSearch: string) => {
    const cleanText = textToSearch.toLowerCase();
    const match = list.find((item) => {
      const nameLower = item.name.toLowerCase();
      const firstWord = nameLower.split(/[\s-]/)[0];
      return (
        cleanText.includes(nameLower) ||
        (firstWord.length >= 4 && cleanText.includes(firstWord))
      );
    });
    return match ? match.id : "";
  };

  useEffect(() => {
    if (open && suppliers.length === 0) {
      fetch("/api/dropshipping/suppliers")
        .then((res) => res.json())
        .then((data) => {
          const list: Supplier[] = data.suppliers || [];
          setSuppliers(list);
          if (list.length > 0 && !selectedSupplierId) {
            setSelectedSupplierId(list[0].id);
          }
        })
        .catch(() => {});
    }
  }, [open, suppliers.length, selectedSupplierId]);

  useEffect(() => {
    if (open && selectedSupplierId) {
      setLoadingDistricts(true);
      setDistricts([]);
      setThanas([]);
      setDistrictId("");
      setThanaId("");
      fetch(`/api/dropshipping/locations?supplierId=${encodeURIComponent(selectedSupplierId)}`)
        .then((res) => res.json())
        .then((data) => {
          const list: LocationItem[] = data.items || [];
          setDistricts(list);
          const combinedAddress = `${shippingAddress} ${district}`;
          const matchedDistrictId = findBestMatchId(list, combinedAddress);
          if (matchedDistrictId) {
            setDistrictId(matchedDistrictId);
          }
        })
        .catch(() => {})
        .finally(() => setLoadingDistricts(false));
    }
  }, [open, selectedSupplierId, shippingAddress, district]);

  useEffect(() => {
    if (open && selectedSupplierId && districtId) {
      setLoadingThanas(true);
      setThanas([]);
      setThanaId("");
      fetch(
        `/api/dropshipping/locations?supplierId=${encodeURIComponent(selectedSupplierId)}&districtId=${encodeURIComponent(districtId)}`
      )
        .then((res) => res.json())
        .then((data) => {
          const list: LocationItem[] = data.items || [];
          setThanas(list);
          const matchedThanaId = findBestMatchId(list, shippingAddress);
          if (matchedThanaId) {
            setThanaId(matchedThanaId);
          }
        })
        .catch(() => {})
        .finally(() => setLoadingThanas(false));
    }
  }, [open, selectedSupplierId, districtId, shippingAddress]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSupplierId) {
      setMessage("❌ একটি সাপ্লায়ার সিলেক্ট করুন।");
      return;
    }

    if (!districtId || !thanaId) {
      setMessage("❌ জেলা এবং থানা সিলেক্ট করুন।");
      return;
    }

    setLoading(true);
    setMessage("");

    const formattedItems = cartItems
      .filter((ci) => ci.product_id.trim() !== "")
      .map((ci) => ({
        product_id: Number(ci.product_id),
        quantity: Number(ci.quantity),
        retail_price: Number(ci.retail_price),
      }));

    if (formattedItems.length === 0) {
      setMessage("❌ অন্তত ১টি প্রোডাক্টের Supplier Product ID দিন।");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/dropshipping/send-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId,
          supplierId: selectedSupplierId,
          external_order_id: orderNumber,
          shipping_name: customerName,
          shipping_phone: customerPhone,
          shipping_address: `${shippingAddress}, ${district}`,
          district_id: Number(districtId),
          thana_id: Number(thanaId),
          shipping_charge: Number(shippingCharge),
          adv_charge: Number(advCharge),
          discount_amount: Number(discountAmount),
          reseller_note: note,
          cart_items: formattedItems,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setMessage(
          `✅ অর্ডারটি সফলভাবে ${data.supplierName || "সাপ্লায়ারে"} পাঠানো হয়েছে ও CONFIRMED করা হয়েছে!`
        );
        router.refresh();
      } else {
        setMessage(`❌ ${data.error || "পাঠানো যায়নি"}`);
      }
    } catch {
      setMessage("❌ নেটওয়ার্ক এরর হয়েছে।");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition"
      >
        🚀 সাপ্লায়ারে পাঠান
      </button>

      {open && (
        <div
          className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-lg w-full p-5 shadow-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center border-b pb-3 mb-4">
              <h2 className="text-lg font-bold text-gray-800">
                সাপ্লায়ারে অর্ডার পাঠান ({orderNumber})
              </h2>
              <button
                onClick={() => setOpen(false)}
                className="text-gray-500 hover:text-gray-800 font-bold text-lg"
              >
                ✕
              </button>
            </div>

            {message && (
              <div className="mb-3 p-2.5 rounded-lg text-sm bg-blue-50 border border-blue-200 text-blue-800">
                {message}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3 text-sm">
              <div>
                <label className="block text-xs font-semibold mb-1 text-gray-700">
                  কোন সাপ্লায়ারে পাঠাবেন?
                </label>
                {suppliers.length === 0 ? (
                  <p className="text-xs text-red-600 bg-red-50 p-2 rounded border border-red-200">
                    কোনো সাপ্লায়ার যুক্ত করা নেই। আগে /admin/dropshipping থেকে সাপ্লায়ার সেভ করুন।
                  </p>
                ) : (
                  <select
                    value={selectedSupplierId}
                    onChange={(e) => setSelectedSupplierId(e.target.value)}
                    required
                    className="w-full border p-2 rounded-lg bg-white font-medium"
                  >
                    {suppliers.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="bg-gray-50 p-3 rounded-lg border space-y-1 text-gray-700">
                <p><strong>নাম:</strong> {customerName}</p>
                <p><strong>ফোন:</strong> {customerPhone}</p>
                <p><strong>ঠিকানা:</strong> {shippingAddress} ({district})</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">জেলা (District)</label>
                  <select
                    value={districtId}
                    onChange={(e) => setDistrictId(e.target.value)}
                    required
                    className="w-full border p-2 rounded-lg bg-white"
                  >
                    <option value="">
                      {loadingDistricts ? "লোড হচ্ছে..." : "জেলা সিলেক্ট করুন"}
                    </option>
                    {districts.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">থানা (Thana)</label>
                  <select
                    value={thanaId}
                    onChange={(e) => setThanaId(e.target.value)}
                    required
                    disabled={!districtId || loadingThanas}
                    className="w-full border p-2 rounded-lg bg-white disabled:bg-gray-100"
                  >
                    <option value="">
                      {!districtId
                        ? "আগে জেলা সিলেক্ট করুন"
                        : loadingThanas
                        ? "লোড হচ্ছে..."
                        : "থানা সিলেক্ট করুন"}
                    </option>
                    {thanas.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs font-semibold mb-1">ডেলিভারি চার্জ</label>
                  <input
                    type="number"
                    value={shippingCharge}
                    onChange={(e) => setShippingCharge(e.target.value)}
                    className="w-full border p-2 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">অ্যাডভান্স</label>
                  <input
                    type="number"
                    value={advCharge}
                    onChange={(e) => setAdvCharge(e.target.value)}
                    className="w-full border p-2 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">ডিসকাউন্ট</label>
                  <input
                    type="number"
                    value={discountAmount}
                    onChange={(e) => setDiscountAmount(e.target.value)}
                    className="w-full border p-2 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">নোট</label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="w-full border p-2 rounded-lg"
                />
              </div>

              <div className="border-t pt-3 space-y-2">
                <p className="text-xs font-bold text-gray-700">প্রোডাক্টসমূহ (Supplier Product ID বসান):</p>
                {cartItems.map((ci, idx) => (
                  <div key={idx} className="bg-gray-50 p-2.5 rounded-lg border space-y-2">
                    <p className="text-xs font-semibold text-gray-800">{ci.name}</p>
                    <div className="grid grid-cols-3 gap-2">
                      <input
                        type="number"
                        placeholder="Product ID"
                        value={ci.product_id}
                        onChange={(e) => {
                          const updated = [...cartItems];
                          updated[idx].product_id = e.target.value;
                          setCartItems(updated);
                        }}
                        className="border p-1.5 rounded bg-white text-xs"
                        required
                      />
                      <input
                        type="number"
                        placeholder="Qty"
                        value={ci.quantity}
                        onChange={(e) => {
                          const updated = [...cartItems];
                          updated[idx].quantity = Number(e.target.value);
                          setCartItems(updated);
                        }}
                        className="border p-1.5 rounded bg-white text-xs"
                        required
                      />
                      <input
                        type="number"
                        placeholder="বিক্রয় মূল্য"
                        value={ci.retail_price}
                        onChange={(e) => {
                          const updated = [...cartItems];
                          updated[idx].retail_price = Number(e.target.value);
                          setCartItems(updated);
                        }}
                        className="border p-1.5 rounded bg-white text-xs"
                        required
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-sm space-y-1 text-emerald-900">
                <div className="flex justify-between text-xs">
                  <span>প্রোডাক্টের মোট মূল্য:</span>
                  <span>৳{productsSubtotal}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span>ডেলিভারি চার্জ:</span>
                  <span>+ ৳{deliveryNum}</span>
                </div>
                {discountNum > 0 && (
                  <div className="flex justify-between text-xs text-red-700">
                    <span>ডিসকাউন্ট:</span>
                    <span>- ৳{discountNum}</span>
                  </div>
                )}
                {advanceNum > 0 && (
                  <div className="flex justify-between text-xs text-blue-700">
                    <span>অ্যাডভান্স:</span>
                    <span>- ৳{advanceNum}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-base border-t border-emerald-200 pt-1.5 mt-1.5">
                  <span>সর্বমোট বিল (COD):</span>
                  <span>৳{grandTotal}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || suppliers.length === 0}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 rounded-xl disabled:opacity-50"
              >
                {loading ? "পাঠানো হচ্ছে..." : "✅ কনফার্ম ও সাপ্লায়ারে পাঠান"}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
