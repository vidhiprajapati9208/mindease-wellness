import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  ChevronRight,
  Clock,
  Calendar,
  BookOpen,
  ShieldCheck,
  ArrowRight,
  HeartHandshake,
  AlertCircle,
  UserCheck
} from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';

const BlogDetail = () => {
  const { slug } = useParams();
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [authorImgFailed, setAuthorImgFailed] = useState(false);
  const [brokenRelatedImages, setBrokenRelatedImages] = useState({});

  const article = SITE_CONFIG.blogs.find((item) => item.slug === slug);

  if (!article) {
    return (
      <div className="min-h-screen bg-[#fcf4f2] dark:bg-[#1a1016] text-stone-900 dark:text-stone-100 py-20 px-4">
        <Helmet>
          <title>Article Not Found | MindEase Wellness Sanctuary</title>
          <meta name="robots" content="noindex" />
        </Helmet>
        <main className="max-w-2xl mx-auto text-center bg-white dark:bg-[#23151e] border border-[#e8d5d1] dark:border-pink-500/20 rounded-[2rem] p-10 shadow-sm">
          <h1 className="font-editorial text-3xl sm:text-4xl text-stone-900 dark:text-stone-100 mb-4">
            Article Not Found
          </h1>
          <p className="text-base text-[#4a323b] dark:text-stone-300 leading-[1.6] mb-8">
            We could not find the wellness article you requested. Explore our full library of therapist-written guides below.
          </p>
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-dustyRose hover:bg-dustyRose-hover text-white font-semibold text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#8f2940]"
          >
            <span>Browse All Articles</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </main>
      </div>
    );
  }

  const authorProfile = SITE_CONFIG.team.find((member) => member.slug === article.authorSlug);
  const canonicalUrl = `${SITE_CONFIG.siteUrl}/blog/${article.slug}`;
  const seoTitle =
    article.title.length <= 49
      ? `${article.title} | MindEase`
      : article.title.length <= 60
      ? article.title
      : `${article.title.slice(0, 57).trimEnd()}...`;
  const seoDescription =
    article.excerpt.length <= 160
      ? article.excerpt
      : `${article.excerpt.slice(0, 157).trimEnd()}...`;

  const relatedArticles = SITE_CONFIG.blogs
    .filter((item) => item.slug !== article.slug)
    .sort((a, b) => {
      const aMatch = a.categorySlug === article.categorySlug ? 1 : 0;
      const bMatch = b.categorySlug === article.categorySlug ? 1 : 0;
      return bMatch - aMatch;
    })
    .slice(0, 3);

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: seoDescription,
    image: [article.imageUrl],
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    articleSection: article.category,
    author: {
      '@type': 'Person',
      name: article.author,
      jobTitle: article.authorQualification,
      url: `${SITE_CONFIG.siteUrl}/therapists/${article.authorSlug}`
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_CONFIG.brandName,
      url: SITE_CONFIG.siteUrl,
      logo: {
        '@type': 'ImageObject',
        url: SITE_CONFIG.logoUrl
      }
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': canonicalUrl
    }
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_CONFIG.siteUrl },
      { '@type': 'ListItem', position: 2, name: 'Wellness Journal', item: `${SITE_CONFIG.siteUrl}/blog` },
      {
        '@type': 'ListItem',
        position: 3,
        name: article.category,
        item: `${SITE_CONFIG.siteUrl}/blog/category/${article.categorySlug}`
      },
      { '@type': 'ListItem', position: 4, name: article.title, item: canonicalUrl }
    ]
  };

  const authorInitials = article.author
    .split(' ')
    .filter((w) => !w.includes(','))
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

  return (
    <div className="min-h-screen bg-[#fcf4f2] dark:bg-[#1a1016] text-stone-900 dark:text-stone-100 pb-24 sm:pb-20">
      <Helmet>
        <title>{seoTitle}</title>
        <meta name="description" content={seoDescription} />
        <link rel="canonical" href={canonicalUrl} />
        <link rel="preload" as="image" href={article.imageUrl} />
        <meta property="og:title" content={article.title} />
        <meta property="og:description" content={seoDescription} />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:type" content="article" />
        <meta property="og:image" content={article.imageUrl} />
        <meta property="article:published_time" content={article.publishedAt} />
        <meta property="article:modified_time" content={article.updatedAt} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={article.title} />
        <meta name="twitter:description" content={seoDescription} />
        <meta name="twitter:image" content={article.imageUrl} />
        <script type="application/ld+json">{JSON.stringify(articleSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumbSchema)}</script>
      </Helmet>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-8">
          <ol className="flex flex-wrap items-center gap-2 text-sm text-[#4a323b] dark:text-stone-300">
            <li>
              <Link
                to="/"
                className="font-medium hover:text-[#8f2940] dark:hover:text-rose-200 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8f2940] rounded"
              >
                Home
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="w-4 h-4 text-[#8f2940] dark:text-rose-300" />
            </li>
            <li>
              <Link
                to="/blog"
                className="font-medium hover:text-[#8f2940] dark:hover:text-rose-200 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8f2940] rounded"
              >
                Wellness Journal
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="w-4 h-4 text-[#8f2940] dark:text-rose-300" />
            </li>
            <li>
              <Link
                to={`/blog/category/${article.categorySlug}`}
                className="font-medium hover:text-[#8f2940] dark:hover:text-rose-200 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8f2940] rounded"
              >
                {article.category}
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="w-4 h-4 text-[#8f2940] dark:text-rose-300" />
            </li>
            <li aria-current="page" className="font-semibold text-[#8f2940] dark:text-rose-200 line-clamp-1">
              {article.title}
            </li>
          </ol>
        </nav>

        <article>
          {/* Article Header */}
          <header className="mb-8">
            <div className="flex flex-wrap items-center gap-3 mb-5">
              <Link
                to={`/blog/category/${article.categorySlug}`}
                className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-[#faecea] dark:bg-[#2d1a26] border border-[#e3c2bd] dark:border-pink-500/30 text-sm font-semibold text-[#8f2940] dark:text-rose-200 hover:bg-[#f5dcd8] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8f2940]"
              >
                {article.category}
              </Link>
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4a323b] dark:text-stone-300">
                <Clock className="w-4 h-4 text-[#8f2940] dark:text-rose-300" aria-hidden="true" />
                {article.readTime}
              </span>
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4a323b] dark:text-stone-300">
                <Calendar className="w-4 h-4 text-[#8f2940] dark:text-rose-300" aria-hidden="true" />
                Published <time dateTime={article.publishedAt}>{article.publishedDisplay}</time>
              </span>
              <span className="text-sm font-medium text-[#4a323b] dark:text-stone-300">
                • Updated <time dateTime={article.updatedAt}>{article.updatedDisplay}</time>
              </span>
            </div>

            <h1 className="font-editorial text-3xl sm:text-5xl text-stone-900 dark:text-stone-100 leading-tight mb-5">
              {article.title}
            </h1>

            <p className="text-base sm:text-lg text-[#4a323b] dark:text-stone-300 leading-[1.6] mb-6">
              {article.excerpt}
            </p>

            {/* Author & Clinical Trust Block */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-white dark:bg-[#23151e] border border-[#e8d5d1] dark:border-pink-500/20 shadow-sm">
              <div className="flex items-center gap-4">
                {authorProfile?.imageUrl && !authorImgFailed ? (
                  <img
                    src={authorProfile.imageUrl}
                    alt={`${article.author}, MindEase clinician`}
                    width={56}
                    height={56}
                    loading="eager"
                    onError={() => setAuthorImgFailed(true)}
                    className="w-14 h-14 rounded-full object-cover object-top border border-[#e3c2bd] dark:border-pink-500/30 shrink-0"
                  />
                ) : (
                  <div
                    aria-hidden="true"
                    className="w-14 h-14 rounded-full bg-[#faecea] dark:bg-[#2d1a26] border border-[#e3c2bd] dark:border-pink-500/30 flex items-center justify-center font-editorial text-lg font-semibold text-[#8f2940] dark:text-rose-200 shrink-0"
                  >
                    {authorInitials}
                  </div>
                )}

                <div>
                  <Link
                    to={`/therapists/${article.authorSlug}`}
                    className="font-editorial text-lg font-semibold text-[#8f2940] dark:text-rose-200 hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8f2940] rounded"
                  >
                    {article.author}
                  </Link>
                  <p className="text-sm text-[#4a323b] dark:text-stone-300">
                    {article.authorQualification}
                  </p>
                </div>
              </div>

              <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#fcf4f2] dark:bg-[#1a1016] border border-[#ead6d2] dark:border-pink-500/20 text-sm font-medium text-[#4a323b] dark:text-stone-300">
                <UserCheck className="w-4 h-4 text-[#8f2940] dark:text-rose-300 shrink-0" aria-hidden="true" />
                <span>{article.reviewedBy}</span>
              </div>
            </div>
          </header>

          {/* Featured Cover Photo */}
          <figure className="mb-10">
            <div className="aspect-[16/10] w-full rounded-[2rem] overflow-hidden border border-[#e8d5d1] dark:border-pink-500/20 bg-[#faecea] dark:bg-[#2d1a26] shadow-sm">
              {!heroImgFailed ? (
                <img
                  src={article.imageUrl}
                  alt={article.alt}
                  width={900}
                  height={563}
                  loading="eager"
                  decoding="async"
                  onError={() => setHeroImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
                  <BookOpen className="w-10 h-10 text-[#8f2940] dark:text-rose-300 mb-3" aria-hidden="true" />
                  <p className="font-editorial text-xl text-[#8f2940] dark:text-rose-200">{article.title}</p>
                </div>
              )}
            </div>
          </figure>

          {/* Table of Contents */}
          <nav
            aria-label="Table of contents"
            className="mb-10 p-6 sm:p-7 rounded-[1.75rem] bg-white dark:bg-[#23151e] border border-[#e8d5d1] dark:border-pink-500/20 shadow-sm"
          >
            <h2 className="font-editorial text-xl sm:text-2xl text-stone-900 dark:text-stone-100 mb-3 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[#8f2940] dark:text-rose-300" aria-hidden="true" />
              In This Guide
            </h2>
            <ol className="space-y-2 list-decimal list-inside">
              {article.sections.map((section) => (
                <li key={section.id} className="text-base text-[#4a323b] dark:text-stone-300 leading-[1.6]">
                  <a
                    href={`#${section.id}`}
                    className="font-medium text-[#8f2940] dark:text-rose-200 hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8f2940] rounded"
                  >
                    {section.heading}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          {/* Full 600+ Word Editorial Body */}
          <div className="space-y-10 bg-white dark:bg-[#23151e] border border-[#e8d5d1] dark:border-pink-500/20 rounded-[2rem] p-7 sm:p-11 shadow-sm">
            {article.sections.map((section) => (
              <section key={section.id} id={section.id} className="scroll-mt-28">
                <h2 className="font-editorial text-2xl sm:text-3xl text-stone-900 dark:text-stone-100 mb-4">
                  {section.heading}
                </h2>
                <div className="space-y-4">
                  {section.paragraphs.map((paragraph, pIdx) => (
                    <p key={pIdx} className="text-base sm:text-[17px] text-[#3d2832] dark:text-stone-200 leading-[1.7]">
                      {paragraph}
                    </p>
                  ))}
                </div>
              </section>
            ))}

            {/* Internal Links to Matching Service & Therapist */}
            <section className="pt-8 border-t border-[#eedad6] dark:border-pink-500/20">
              <h2 className="font-editorial text-2xl text-stone-900 dark:text-stone-100 mb-3">
                Explore Guided Clinical Support
              </h2>
              <p className="text-base text-[#3d2832] dark:text-stone-200 leading-[1.6] mb-5">
                Reading practical reflections is a gentle first step. If you would like personal support tailored to your daily rhythm, you can learn more about our{' '}
                <Link
                  to={article.serviceLink}
                  className="font-semibold text-[#8f2940] dark:text-rose-200 underline underline-offset-4 hover:text-[#6e1c2f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8f2940] rounded"
                >
                  {article.serviceLabel}
                </Link>{' '}
                or connect directly with{' '}
                <Link
                  to={`/therapists/${article.authorSlug}`}
                  className="font-semibold text-[#8f2940] dark:text-rose-200 underline underline-offset-4 hover:text-[#6e1c2f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8f2940] rounded"
                >
                  {article.author}
                </Link>
                .
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <Link
                  to="/book"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-dustyRose hover:bg-dustyRose-hover text-white font-semibold text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#8f2940]"
                >
                  <span>Book a Session</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <Link
                  to={article.serviceLink}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#fcf4f2] dark:bg-[#1a1016] border border-[#b4536a] dark:border-pink-400/50 text-[#8f2940] dark:text-rose-200 font-semibold text-sm hover:bg-[#faecea] dark:hover:bg-[#2d1a26] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8f2940]"
                >
                  <span>Learn about {article.serviceLabel}</span>
                </Link>
              </div>
            </section>
          </div>

          {/* Educational & Helpline Disclaimer */}
          <aside
            aria-label="Clinical disclaimer"
            className="mt-8 p-6 rounded-2xl bg-[#faecea] dark:bg-[#2d1a26] border border-[#e3c2bd] dark:border-pink-500/30 flex items-start gap-3.5"
          >
            <AlertCircle className="w-5 h-5 text-[#8f2940] dark:text-rose-200 shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-sm sm:text-base text-[#3d2832] dark:text-stone-200 leading-[1.6]">
              This article is for education and is not a substitute for professional advice. If you are in crisis, call{' '}
              <span className="font-bold text-[#8f2940] dark:text-rose-200">Tele-MANAS {SITE_CONFIG.crisisHelpline.number}</span>.
            </p>
          </aside>
        </article>

        {/* Bottom Consultation CTA */}
        <section className="mt-12 p-8 sm:p-10 rounded-[2rem] bg-white dark:bg-[#23151e] border border-[#e8d5d1] dark:border-pink-500/20 shadow-sm text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#faecea] dark:bg-[#2d1a26] text-[#8f2940] dark:text-rose-200 mb-4">
            <HeartHandshake className="w-6 h-6" aria-hidden="true" />
          </div>
          <h2 className="font-editorial text-2xl sm:text-3xl text-stone-900 dark:text-stone-100 mb-3">
            Would you like to talk this through gently?
          </h2>
          <p className="text-base text-[#4a323b] dark:text-stone-300 leading-[1.6] max-w-xl mx-auto mb-6">
            Our licensed clinicians offer confidential online and in-person therapy across India, at a pace that honours your comfort.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/book"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-dustyRose hover:bg-dustyRose-hover text-white font-semibold text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#8f2940]"
            >
              <span>Book a Free 15-Min Consultation</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              to="/therapists"
              className="text-sm font-semibold text-[#8f2940] dark:text-rose-200 underline underline-offset-4 hover:text-[#6e1c2f] px-3 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8f2940] rounded"
            >
              Meet our therapists
            </Link>
          </div>
        </section>

        {/* Related Articles */}
        <section className="mt-14" aria-labelledby="related-articles-heading">
          <div className="flex items-center justify-between gap-4 mb-6">
            <h2 id="related-articles-heading" className="font-editorial text-2xl sm:text-3xl text-stone-900 dark:text-stone-100">
              Related Reflections
            </h2>
            <Link
              to="/blog"
              className="text-sm font-semibold text-[#8f2940] dark:text-rose-200 hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8f2940] rounded"
            >
              View all articles →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {relatedArticles.map((rel) => {
              const isBroken = !!brokenRelatedImages[rel.slug];
              return (
                <article
                  key={rel.slug}
                  className="bg-white dark:bg-[#23151e] rounded-[1.75rem] border border-[#e8d5d1] dark:border-pink-500/20 shadow-sm overflow-hidden flex flex-col hover:shadow-md transition-shadow"
                >
                  <Link
                    to={`/blog/${rel.slug}`}
                    tabIndex={-1}
                    aria-hidden="true"
                    className="block aspect-[16/10] w-full bg-[#faecea] dark:bg-[#2d1a26] overflow-hidden"
                  >
                    {!isBroken ? (
                      <img
                        src={rel.imageUrl}
                        alt=""
                        width={600}
                        height={375}
                        loading="lazy"
                        decoding="async"
                        onError={() =>
                          setBrokenRelatedImages((prev) => ({ ...prev, [rel.slug]: true }))
                        }
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center p-4">
                        <BookOpen className="w-8 h-8 text-[#8f2940] dark:text-rose-300" aria-hidden="true" />
                      </div>
                    )}
                  </Link>

                  <div className="p-6 flex flex-col flex-1 justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-sm text-[#4a323b] dark:text-stone-300 mb-2">
                        <Link
                          to={`/blog/category/${rel.categorySlug}`}
                          className="font-semibold text-[#8f2940] dark:text-rose-200 hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8f2940] rounded"
                        >
                          {rel.category}
                        </Link>
                        <span>{rel.readTime}</span>
                      </div>

                      <h3 className="font-editorial text-xl text-stone-900 dark:text-stone-100 leading-snug mb-2">
                        <Link
                          to={`/blog/${rel.slug}`}
                          className="hover:text-[#8f2940] dark:hover:text-rose-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8f2940] rounded"
                        >
                          {rel.title}
                        </Link>
                      </h3>

                      <p className="text-base text-[#4a323b] dark:text-stone-300 leading-[1.6] line-clamp-3 mb-4">
                        {rel.excerpt}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#f3e4e1] dark:border-pink-500/15 flex items-center justify-between text-sm">
                      <Link
                        to={`/therapists/${rel.authorSlug}`}
                        className="font-medium text-[#4a323b] dark:text-stone-300 hover:text-[#8f2940] dark:hover:text-rose-200 hover:underline underline-offset-4"
                      >
                        {rel.author}
                      </Link>
                      <span className="inline-flex items-center gap-1 font-semibold text-[#8f2940] dark:text-rose-200">
                        <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Guide</span>
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </main>

      {/* Sticky mobile consultation CTA */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#1e111b]/95 backdrop-blur-md border-t border-[#e8d5d1] dark:border-pink-500/20 px-4 py-3 shadow-lg">
        <Link
          to="/book"
          className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-dustyRose hover:bg-dustyRose-hover text-white font-semibold text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8f2940]"
        >
          <span>Book a free 15-min consultation</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
};

export default BlogDetail;
