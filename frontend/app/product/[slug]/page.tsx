import Link from "next/link";
import type { Metadata } from "next";
import { getProduct, products } from "../../lib/products";
import ProductDetail from "./ProductDetail";
import styles from "./product-detail.module.css";

export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(slug);
  return {
    title: product ? `${product.name} | FORMA` : "Product not found | FORMA",
    description: product?.description || "This FORMA product could not be found.",
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  let product = getProduct(slug);
  try {
    const backendUrl = process.env.BACKEND_URL;
    const productUrl = backendUrl
      ? new URL(`/api/products/${encodeURIComponent(slug)}`, backendUrl).toString()
      : `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"}/products/${encodeURIComponent(slug)}`;
    const res = await fetch(productUrl, { cache: "no-store" });
    if (res.ok) {
      const json = await res.json();
      if (json?.data) {
        product = {
          ...product,
          ...json.data,
        };
      }
    }
  } catch {
    // fallback to static getProduct
  }

  if (!product) {
    return (
      <main className={styles.notFoundWrap}>
        <section className={styles.notFoundCard}>
          <p>FORMA</p>
          <h1>Product not found</h1>
          <p>This piece may have moved or is no longer available.</p>
          <Link href="/shop" className={styles.backLink}>Back to shop</Link>
        </section>
      </main>
    );
  }

  return <ProductDetail product={product} />;
}
