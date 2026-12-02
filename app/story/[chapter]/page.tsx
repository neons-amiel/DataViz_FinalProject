import type { Metadata } from "next";
import { notFound } from "next/navigation";
import StoryShell from "@/components/story/StoryShell";
import { CHAPTERS, CHAPTER_COUNT } from "@/lib/story";

type Props = { params: Promise<{ chapter: string }> };

export function generateStaticParams() {
  return CHAPTERS.map((_, i) => ({ chapter: String(i + 1) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const n = Number((await params).chapter);
  return { title: CHAPTERS[n - 1]?.title ?? "The Story" };
}

export default async function Page({ params }: Props) {
  const n = Number((await params).chapter);
  if (!Number.isInteger(n) || n < 1 || n > CHAPTER_COUNT) notFound();
  return <StoryShell chapter={n} />;
}
