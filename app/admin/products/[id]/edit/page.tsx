import { notFound } from "next/navigation";
import { prisma } from "../../../../../lib/prisma";
import EditProductForm from "./EditProductForm";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const product = await prisma.product.findUnique({
    where: { id },
    include: { category: true },
  });

  if (!product) notFound();

  return (
    <EditProductForm
      initialData={{
        id: product.id,
        name: product.name,
        categoryName: product.category.name,
        basePrice: Number(product.basePrice),
        discountPrice: product.discountPrice ? Number(product.discountPrice) : null,
        stock: product.stock,
        imageUrl: product.images[0] || "",
        description: product.description,
      }}
    />
  );
}
