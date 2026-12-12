import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import JsonLd from "@/src/components/seo/JsonLd";
import { ARTICLES, getArticle } from "@/src/content/insights";
import { SITE_NAME, SITE_URL } from "@/src/lib/site";
import { listedDate } from "@/src/lib/date";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => ARTICLES.map((a) => ({ slug: a.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = getArticle((await params).slug);
  if (!a) return {};
  const url = `/insights/${a.slug}`;
  return {
    title: a.metaTitle,
    description: a.description,
    alternates: { canonical: url },
    openGraph: { type: "article", title: a.metaTitle, description: a.description, url, publishedTime: a.published, modifiedTime: a.updated, images: ["/opengraph-image"] },
  };
}

export default async function ArticlePage({ params }: Props) {
  const a = getArticle((await params).slug);
  if (!a) notFound();
  const url = `${SITE_URL}/insights/${a.slug}`;

  return (
    <article className="mx-auto max-w-[760px] px-4 py-12 sm:px-6 md:py-16">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: a.title,
          description: a.description,
          datePublished: a.published,
          dateModified: a.updated,
          mainEntityOfPage: url,
          author: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
          publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
            { "@type": "ListItem", position: 2, name: "Insights", item: `${SITE_URL}/insights` },
            { "@type": "ListItem", position: 3, name: a.title, item: url },
          ],
        }}
      />
      <nav aria-label="Breadcrumb" className="text-sm text-slate-500">
        <Link href="/" className="hover:text-slate-800">Home</Link> / <Link href="/insights" className="hover:text-slate-800">Insights</Link>
      </nav>
      <p className="mt-6 text-xs font-semibold uppercase tracking-[0.12em] text-[#C5A028]">{a.category}</p>
      <h1 className="mt-2 font-display text-3xl font-semibold leading-tight text-slate-900 sm:text-4xl">{a.title}</h1>
      <p className="mt-3 text-sm text-slate-500">
        By {SITE_NAME} · Last updated <time dateTime={a.updated}>{listedDate(a.updated)}</time>
      </p>
      {a.body}
      {a.sources?.length ? (
        <section className="mt-10 border-t border-slate-200 pt-6">
          <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-slate-500">Sources</h2>
          <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm text-slate-600">
            {a.sources.map((src) => (
              <li key={src.url}>
                <a href={src.url} target="_blank" rel="noopener noreferrer" className="underline hover:text-slate-900">{src.title}</a>, {src.publisher} ({src.year})
              </li>
            ))}
          </ol>
        </section>
      ) : null}
    </article>
  );
}
