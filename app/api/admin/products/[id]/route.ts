import { NextResponse } from "next/server";
import { prisma } from "../../../../../lib/prisma";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { name, description, basePrice, discountPrice, stock, categoryName, imageUrl } = body;

    const categorySlug = categoryName.toLowerCase().trim().replace(/\s+/g, "-");
    const category = await prisma.category.upsert({
      where: { slug: categorySlug },
      update: {},
      create: {
        name: categoryName.trim(),
        slug: categorySlug,
      },
    });

    const updated = await prisma.product.update({
      where: { id },
      data: {
        name: name.trim(),
        description: description || "",
        basePrice: parseFloat(basePrice),
        discountPrice: discountPrice ? parseFloat(discountPrice) : null,
        stock: parseInt(stock) || 0,
        images: imageUrl ? [imageUrl] : undefined,
        categoryId: category.id,
      },
    });

    return NextResponse.json({ success: true, product: updated });
  } catch (error) {
    console.error("Update Error:", error);
    return NextResponse.json({ error: "প্রোডাক্ট আপডেট করা যায়নি" }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await prisma.product.delete({
      where: { id },
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete Error:", error);
    return NextResponse.json({ error: "প্রোডাক্ট ডিলিট করা যায়নি" }, { status: 500 });
  }
}
