import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ShowcaseView from "@/components/showcase/ShowcaseView";
import { showcase, showcaseBySlug } from "@/lib/showcase";

export const dynamicParams = false;
export const generateStaticParams = () => showcase.map((s) => ({ slug: s.slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const s = showcaseBySlug((await params).slug);
  return s ? { title: `${s.title} · Showcase`, description: s.description } : {};
}

export default async function ShowcaseApp({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!showcaseBySlug(slug)) notFound();
  return <ShowcaseView slug={slug} />;
}
