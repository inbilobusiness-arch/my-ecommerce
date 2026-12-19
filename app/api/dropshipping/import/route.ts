import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// সাপ্লায়ার API থেকে প্রোডাক্ট লিস্ট আনা
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const apiUrl = searchParams.get("apiUrl");
    const token = searchParams.get("token");

    if (!apiUrl) {
      return NextResponse.json({ error: "API URL দেওয়া হয়নি" }, { status: 400 });
    }

    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (token) {
      headers["Authorization"] = token.startsWith("Bearer ") ? token : `Bearer ${token}`;
      headers["x-api-key"] = token;
    }

    const res = await fetch(apiUrl, { headers, cache: "no-store" });
    const data = await res.json();

    // বিভিন্ন কোম্পানির API রেসপন্স ফরম্যাট হ্যান্ডেল করা
    const list = Array.isArray(data)
      ? data
      : data.products || data.data || data.items || [];

    return NextResponse.json({ products: list });
  } catch (error) {
    console.error("Fetch supplier error:", error);
    return NextResponse.json(
      { error: "সাপ্লায়ার API থেকে ডাটা আনতে সমস্যা হয়েছে। URL ও টোকেন চেক করুন।" },
      { status: 500 }
    );
  }
}

// ১ ক্লিকে প্রোডাক্ট নিজের ডাটাবেজে ইম্পোর্ট করা
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const name = body.name || body.title || "Imported Product";
    const price = Number(body.price || body.selling_price || body.basePrice || 0);
    const description = body.description || body.short_description || name;
    const rawImages = body.images || (body.image ? [body.image] : []) || (body.thumbnail ? [body.thumbnail] : []);
    const images = Array.isArray(rawImages)
      ? rawImages.map((img: string | { src?: string; url?: string }) =>
          typeof img === "string" ? img : img?.src || img?.url || ""
        ).filter(Boolean)
      : [];

    const slug = `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now()}`;

    // ডিফল্ট ক্যাটাগরি খুঁজে বের করা বা তৈরি করা
    let category = await prisma.category.findFirst();
    if (!category) {
      category = await prisma.category.create({
        data: { name: "Imported", slug: "imported" },
      });
    }

    const product = await prisma.product.create({
      data: {
        name,
        slug,
        description,
        basePrice: price,
        stock: Number(body.stock || 10),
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
