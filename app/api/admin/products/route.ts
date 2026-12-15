import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, description, basePrice, discountPrice, stock, categoryName, imageUrl } = body;

    if (!name || !basePrice || !categoryName) {
      return NextResponse.json({ error: "নাম, দাম এবং ক্যাটাগরি আবশ্যক" }, { status: 400 });
    }

    const categorySlug = categoryName.toLowerCase().trim().replace(/\s+/g, "-");
    const category = await prisma.category.upsert({
      where: { slug: categorySlug },
      update: {},
      create: {
        name: categoryName.trim(),
        slug: categorySlug,
      },
    });

    const productSlug = `${name.toLowerCase().trim().replace(/\s+/g, "-")}-${Date.now().toString().slice(-4)}`;

    const validImage = imageUrl && (imageUrl.startsWith("http") || imageUrl.startsWith("/uploads")) 
      ? imageUrl.trim() 
      : "https://placehold.co/600x600?text=Product";

    const product = await prisma.product.create({
      data: {
        name: name.trim(),
        slug: productSlug,
        description: description || "No description provided.",
        basePrice: parseFloat(basePrice),
        discountPrice: discountPrice ? parseFloat(discountPrice) : null,
        stock: parseInt(stock) || 10,
        images: [validImage],
        categoryId: category.id,
        isFeatured: true,
      },
    });

    return NextResponse.json({ success: true, product }, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("Product Create Error:", error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
