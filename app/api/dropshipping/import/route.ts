import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// সাপ্লায়ার API থেকে প্রোডাক্ট লিস্ট আনা (Pagination সাপোর্টসহ)
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const apiUrl = searchParams.get("apiUrl");
    const token = searchParams.get("token");
    const page = Number(searchParams.get("page") || 1);

    if (!apiUrl) {
      return NextResponse.json({ error: "API URL দেওয়া হয়নি" }, { status: 400 });
    }

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      Accept: "application/json",
    };
    if (token) {
      headers["Authorization"] = token.startsWith("Bearer ") ? token : `Bearer ${token}`;
      headers["x-api-key"] = token;
    }

    // URL-এ page প্যারামিটার যুক্ত করা
    const targetUrl = new URL(apiUrl);
    if (page > 1 || !targetUrl.searchParams.has("page")) {
      targetUrl.searchParams.set("page", String(page));
    }

    const res = await fetch(targetUrl.toString(), { headers, cache: "no-store" });
    const data = await res.json();

    // বিভিন্ন কোম্পানির API রেসপন্স ফরম্যাট হ্যান্ডেল করা
    const list = Array.isArray(data)
      ? data
      : data.products || data.data || data.items || [];

    // Pagination তথ্য বের করা (Laravel / DropBazar BD / অন্য API)
    const meta = data.meta || data.pagination || data;
    const currentPage = Number(meta?.current_page || meta?.page || page);
    const lastPage = Number(meta?.last_page || meta?.total_pages || meta?.lastPage || 0);
    const total = Number(meta?.total || 0);

    return NextResponse.json({
      products: list,
      pagination: {
        currentPage,
        lastPage,
        total,
        hasNext: lastPage > 0 ? currentPage < lastPage : list.length >= 20,
      },
    });
  } catch (error) {
    console.error("Fetch supplier error:", error);
    return NextResponse.json(
      { error: "সাপ্লায়ার API থেকে ডাটা আনতে সমস্যা হয়েছে। URL ও টোকেন চেক করুন।" },
      { status: 500 }
    );
  }
}

// ১ ক্লিকে প্রোডাক্ট নিজের ডাটাবেজে ইম্পোর্ট করা (খুচরা রেট suggested_price প্রাধান্য পাবে)
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const name = body.name || body.title || "Imported Product";

    // খুচরা রেট (suggested_price) আগে ধরবে, না থাকলে selling_price বা price
    const retailPrice = Number(
      body.suggested_price ||
        body.suggestedPrice ||
        body.retail_price ||
        body.selling_price ||
        body.price ||
        body.basePrice ||
        0
    );

    const description = body.description || body.short_description || name;
    const rawImages =
      body.images && Array.isArray(body.images) && body.images.length > 0
        ? body.images
        : body.thumbnail
        ? [body.thumbnail]
        : body.image
        ? [body.image]
        : [];

    const images = rawImages
      .map((img: string | { src?: string; url?: string }) =>
        typeof img === "string" ? img : img?.src || img?.url || ""
      )
      .filter(Boolean);

    const slug = `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now()}`;

    // ডিফল্ট ক্যাটাগরি খুঁজে বের করা বা তৈরি করা
    let category = await prisma.category.findFirst();
    if (!category) {
      category = await prisma.category.create({
        data: { name: "Imported", slug: "imported" },
      });
    }

    const stockQty =
      typeof body.stock === "number" ? body.stock : body.stock === false ? 0 : 10;

    const product = await prisma.product.create({
      data: {
        name,
        slug,
        description,
        basePrice: retailPrice,
        stock: stockQty,
        images: images.length ? images : ["https://placehold.co/600x600?text=Product"],
        categoryId: category.id,
        isPublished: true,
      },
    });

    return NextResponse.json({ success: true, product });
  } catch (error) {
    console.error("Import error:", error);
    return NextResponse.json({ error: "প্রোডাক্ট ইম্পোর্ট করতে সমস্যা হয়েছে" }, { status: 500 });
  }
}
