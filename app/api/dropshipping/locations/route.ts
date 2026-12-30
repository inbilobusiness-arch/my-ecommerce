import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const supplierId = searchParams.get("supplierId");
    const districtId = searchParams.get("districtId");

    const supplierSetting = await prisma.siteSetting.findUnique({
      where: { key: "dropshipping_suppliers" },
    });

    let token = "";
    let baseUrl = "";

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
      return NextResponse.json({ items: [] });
    }

    const endpoint = districtId
      ? `${baseUrl}/districts/${districtId}/thanas`
      : `${baseUrl}/districts`;

    const res = await fetch(endpoint, {
      headers: {
        Accept: "application/json",
        Authorization: token.startsWith("Bearer ") ? token : `Bearer ${token}`,
        "x-api-key": token,
      },
      cache: "no-store",
    });

    const data = await res.json().catch(() => ({}));
    const rawList = Array.isArray(data)
      ? data
      : Array.isArray(data?.data)
      ? data.data
      : Array.isArray(data?.districts)
      ? data.districts
      : Array.isArray(data?.thanas)
      ? data.thanas
      : [];

    const items = rawList.map((item: { id: number | string; name?: string; title?: string; bn_name?: string }) => ({
      id: String(item.id),
      name: item.bn_name || item.name || item.title || `ID: ${item.id}`,
    }));

    return NextResponse.json({ items });
  } catch (error) {
    console.error("Locations API error:", error);
    return NextResponse.json({ items: [] }, { status: 500 });
  }
}
