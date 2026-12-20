import React, { useState, useEffect } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  Search,
  Clock,
  ArrowRight,
  ChevronRight,
  BookOpen,
  HeartHandshake,
  Mail,
  CheckCircle2,
  AlertCircle,
  ShieldCheck
} from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';
import api from '../services/api';

const PAGE_SIZE = 3;
const POPULAR_TOPICS = ['Anxiety', 'Burnout', 'Grief', 'Boundaries'];

const Blog = () => {
  const { category: categoryParam } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  const urlQuery = (searchParams.get('q') || '').trim();
  const pageParam = Math.max(1, parseInt(searchParams.get('page') || '1', 10) || 1);

  const [searchInput, setSearchInput] = useState(urlQuery);
  const [brokenImages, setBrokenImages] = useState({});

  // Newsletter state
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState('idle'); // idle | loading | success | error
  const [newsletterFeedback, setNewsletterFeedback] = useState('');

  useEffect(() => {
    setSearchInput(urlQuery);
  }, [urlQuery]);

  const activeCategoryObj = categoryParam
    ? SITE_CONFIG.blogCategories.find((c) => c.slug === categoryParam)
    : null;

  const allArticles = SITE_CONFIG.blogs;

  const filteredArticles = allArticles.filter((article) => {
    if (activeCategoryObj && article.categorySlug !== activeCategoryObj.slug) {
      return false;
    }
    if (!urlQuery) return true;
    const q = urlQuery.toLowerCase();
    const searchable = [
      article.title,
      article.excerpt,
      article.category,
      article.author,
      ...(article.topics || [])
    ]
      .join(' ')
      .toLowerCase();
    return searchable.includes(q);
  });

  const totalPages = Math.max(1, Math.ceil(filteredArticles.length / PAGE_SIZE));
  const safePage = Math.min(pageParam, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const pageArticles = filteredArticles.slice(startIndex, startIndex + PAGE_SIZE);

  const showFeaturedLayout = !activeCategoryObj && !urlQuery && safePage === 1 && pageArticles.length > 0;
  const featuredArticle = showFeaturedLayout ? pageArticles[0] : null;
  const gridArticles = showFeaturedLayout ? pageArticles.slice(1) : pageArticles;

  const isMainBlog = !activeCategoryObj;
  const pageTitle = activeCategoryObj
    ? activeCategoryObj.metaTitle
    : safePage > 1
    ? `Mental Health Articles — Page ${safePage} | MindEase`
    : 'Mental Health Blog & Wellness Tips | MindEase';

  const pageDescription = activeCategoryObj
    ? activeCategoryObj.metaDescription
    : 'Explore therapist-written articles on anxiety, burnout, grief, and family boundaries from MindEase Wellness Sanctuary in India.';

  const basePath = activeCategoryObj ? `/blog/category/${activeCategoryObj.slug}` : '/blog';
  const canonicalUrl =
    safePage > 1 && !urlQuery
      ? `${SITE_CONFIG.siteUrl}${basePath}?page=${safePage}`
      : `${SITE_CONFIG.siteUrl}${basePath}`;

  const prevUrl =
    safePage === 2
      ? `${SITE_CONFIG.siteUrl}${basePath}`
      : safePage > 2
      ? `${SITE_CONFIG.siteUrl}${basePath}?page=${safePage - 1}`
      : null;

  const nextUrl =
    safePage < totalPages && !urlQuery
      ? `${SITE_CONFIG.siteUrl}${basePath}?page=${safePage + 1}`
      : null;

  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: activeCategoryObj ? activeCategoryObj.name : 'Mental Health Articles & Wellness Tips',
    description: pageDescription,
    url: canonicalUrl
  };

  const itemListSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: pageArticles.map((article, idx) => ({
      '@type': 'ListItem',
      position: startIndex + idx + 1,
      url: `${SITE_CONFIG.siteUrl}/blog/${article.slug}`,
      name: article.title
    }))
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_CONFIG.siteUrl },
      { '@type': 'ListItem', position: 2, name: 'Wellness Journal', item: `${SITE_CONFIG.siteUrl}/blog` },
      ...(activeCategoryObj
        ? [
            {
              '@type': 'ListItem',
              position: 3,
              name: activeCategoryObj.name,
              item: `${SITE_CONFIG.siteUrl}/blog/category/${activeCategoryObj.slug}`
            }
          ]
        : [])
    ]
  };

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchInput(val);
    const trimmed = val.trim();
    const nextParams = new URLSearchParams();
    if (trimmed) {
      nextParams.set('q', trimmed);
    }
    setSearchParams(nextParams, { replace: true });
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchInput.trim();
    const nextParams = new URLSearchParams();
    if (trimmed) {
      nextParams.set('q', trimmed);
    }
    setSearchParams(nextParams);
  };

  const handleNewsletterSubmit = async (e) => {
    e.preventDefault();
    if (newsletterStatus === 'loading') return;

    const trimmedEmail = newsletterEmail.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(trimmedEmail)) {
      setNewsletterStatus('error');
      setNewsletterFeedback('Please enter a valid email address so we can send weekly reflections.');
      return;
    }

    setNewsletterStatus('loading');
    setNewsletterFeedback('Subscribing you to the Weekly Wellness Journal...');

    try {
      await api.post('/contact', {
        firstName: 'Newsletter',
        lastName: 'Subscriber',
        email: trimmedEmail,
        message: 'Weekly Wellness Journal newsletter subscription from /blog page.'
      });
      setNewsletterStatus('success');
      setNewsletterFeedback('Thank you for joining. Watch your inbox for our calm weekly letter.');
      setNewsletterEmail('');
    } catch (error) {
      setNewsletterStatus('error');
      setNewsletterFeedback(
        error.response?.data?.message ||
          'We could not save your subscription right now. Please try again in a moment.'
      );
    }
  };

  return (
    <div className="min-h-screen bg-[#fcf4f2] dark:bg-[#1a1016] text-stone-900 dark:text-stone-100 pb-24 sm:pb-20">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDescription} />
        <link rel="canonical" href={canonicalUrl} />
        <link
          rel="alternate"
          type="application/rss+xml"
          title="MindEase Wellness Journal RSS"
          href={`${SITE_CONFIG.siteUrl}/rss.xml`}
        />
        {prevUrl && <link rel="prev" href={prevUrl} />}
        {nextUrl && <link rel="next" href={nextUrl} />}
        {featuredArticle && <link rel="preload" as="image" href={featuredArticle.imageUrl} />}
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={pageDescription} />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:type" content="website" />
        <meta property="og:image" content={allArticles[0]?.imageUrl || SITE_CONFIG.logoUrl} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={pageTitle} />
        <meta name="twitter:description" content={pageDescription} />
        <script type="application/ld+json">{JSON.stringify(collectionSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(itemListSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumbSchema)}</script>
      </Helmet>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12">
        {/* Visible Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-6">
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
            {activeCategoryObj ? (
              <>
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
                <li aria-current="page" className="font-semibold text-[#8f2940] dark:text-rose-200">
                  {activeCategoryObj.name}
                </li>
              </>
            ) : (
              <li aria-current="page" className="font-semibold text-[#8f2940] dark:text-rose-200">
                Wellness Journal
              </li>
            )}
          </ol>
        </nav>

        {/* Page Header */}
        <header className="text-center max-w-3xl mx-auto mb-10">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#faecea] dark:bg-[#2d1a26] border border-[#e3c2bd] dark:border-pink-500/30 text-sm font-semibold text-[#8f2940] dark:text-rose-200 mb-4">
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            {activeCategoryObj ? `${activeCategoryObj.name} Guides` : 'MindEase Wellness Library'}
          </span>

          <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[3.4rem] text-stone-900 dark:text-stone-100 leading-tight mb-4">
            {activeCategoryObj
              ? `${activeCategoryObj.name} Articles & Guides`
              : 'Mental Health Articles & Wellness Tips'}
          </h1>

          <p className="text-base sm:text-lg text-[#4a323b] dark:text-stone-300 leading-[1.6]">
            {activeCategoryObj
              ? activeCategoryObj.intro
              : 'Reflections for inner peace — thoughtful, compassionate guides written by our licensed therapists.'}
          </p>
        </header>

        {/* Search + Category Filter Links + Popular Topics */}
        <section aria-label="Search and topic filters" className="mb-10 space-y-5">
          <form onSubmit={handleSearchSubmit} className="max-w-xl mx-auto" role="search">
            <label htmlFor="blog-search" className="sr-only">
              Search mental health articles
            </label>
            <div className="relative">
              <Search
                className="w-5 h-5 text-[#8f2940] dark:text-rose-300 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="blog-search"
                type="search"
                value={searchInput}
                onChange={handleSearchChange}
                placeholder="Search anxiety, burnout, grief, boundaries..."
                className="w-full pl-12 pr-4 py-3.5 rounded-full bg-white dark:bg-[#23151e] border border-[#e3c2bd] dark:border-pink-500/30 text-base text-stone-900 dark:text-stone-100 placeholder-[#6d505b] dark:placeholder-stone-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#8f2940]"
              />
            </div>
          </form>

          {/* Crawlable Category Navigation Pills */}
          <nav aria-label="Article categories" className="flex flex-wrap items-center justify-center gap-2.5">
            <Link
              to="/blog"
              aria-current={isMainBlog && !urlQuery ? 'page' : undefined}
              className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8f2940] ${
                isMainBlog && !urlQuery
                  ? 'bg-dustyRose text-white shadow-sm'
                  : 'bg-white dark:bg-[#23151e] text-[#8f2940] dark:text-rose-200 border border-[#e3c2bd] dark:border-pink-500/30 hover:bg-[#faecea] dark:hover:bg-[#2d1a26]'
              }`}
            >
              All Topics
            </Link>
            {SITE_CONFIG.blogCategories.map((cat) => {
              const isSelected = activeCategoryObj?.slug === cat.slug;
              return (
                <Link
                  key={cat.slug}
                  to={`/blog/category/${cat.slug}`}
                  aria-current={isSelected ? 'page' : undefined}
                  className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8f2940] ${
                    isSelected
                      ? 'bg-dustyRose text-white shadow-sm'
                      : 'bg-white dark:bg-[#23151e] text-[#8f2940] dark:text-rose-200 border border-[#e3c2bd] dark:border-pink-500/30 hover:bg-[#faecea] dark:hover:bg-[#2d1a26]'
                  }`}
                >
                  {cat.name}
                </Link>
              );
            })}
          </nav>

          {/* Popular Topic Chips */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            <span className="text-sm font-semibold text-[#4a323b] dark:text-stone-300 mr-1">
              Popular topics:
            </span>
            {POPULAR_TOPICS.map((topic) => {
              const isTopicActive = urlQuery.toLowerCase() === topic.toLowerCase();
              return (
                <Link
                  key={topic}
                  to={isTopicActive ? basePath : `${basePath}?q=${encodeURIComponent(topic)}`}
                  aria-current={isTopicActive ? 'true' : undefined}
                  className={`px-3.5 py-1 rounded-full text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8f2940] ${
                    isTopicActive
                      ? 'bg-[#8f2940] text-white'
                      : 'bg-[#faecea] dark:bg-[#2d1a26] text-[#8f2940] dark:text-rose-200 border border-[#e3c2bd] dark:border-pink-500/30 hover:bg-[#f5dcd8]'
                  }`}
                >
                  #{topic}
                </Link>
              );
            })}
          </div>
        </section>

        {/* Empty State */}
        {filteredArticles.length === 0 ? (
          <section
            aria-label="No search results"
            className="max-w-2xl mx-auto text-center p-10 rounded-[2rem] bg-white dark:bg-[#23151e] border border-[#e8d5d1] dark:border-pink-500/20 shadow-sm mb-14"
          >
            <BookOpen className="w-10 h-10 text-[#8f2940] dark:text-rose-300 mx-auto mb-3" aria-hidden="true" />
            <h2 className="font-editorial text-2xl text-stone-900 dark:text-stone-100 mb-2">
              No articles matched your search
            </h2>
            <p className="text-base text-[#4a323b] dark:text-stone-300 leading-[1.6] mb-6">
              Try searching for topics like Anxiety, Burnout, Grief, or Boundaries, or view our full Wellness Journal.
            </p>
            <Link
              to="/blog"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-dustyRose hover:bg-dustyRose-hover text-white font-semibold text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8f2940]"
            >
              <span>Reset Search &amp; View All Articles</span>
            </Link>
          </section>
        ) : (
          <>
            {/* Featured Article Card (Fixed height gap via flex-col justify-between) */}
            {featuredArticle && (
              <section aria-label="Featured article" className="mb-12">
                <article className="bg-white dark:bg-[#23151e] rounded-[2rem] border border-[#e8d5d1] dark:border-pink-500/20 shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12">
                  <Link
                    to={`/blog/${featuredArticle.slug}`}
                    tabIndex={-1}
                    aria-hidden="true"
                    className="lg:col-span-6 block aspect-[16/10] lg:aspect-auto lg:min-h-[360px] bg-[#faecea] dark:bg-[#2d1a26] overflow-hidden"
                  >
                    {!brokenImages[featuredArticle.slug] ? (
                      <img
                        src={featuredArticle.imageUrl}
                        alt=""
                        width={900}
                        height={600}
                        loading="eager"
                        decoding="async"
                        onError={() =>
                          setBrokenImages((prev) => ({ ...prev, [featuredArticle.slug]: true }))
                        }
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center p-8">
                        <BookOpen className="w-12 h-12 text-[#8f2940] dark:text-rose-300" aria-hidden="true" />
                      </div>
                    )}
                  </Link>

                  <div className="lg:col-span-6 p-7 sm:p-10 flex flex-col justify-between min-h-[320px] gap-6">
                    <div>
                      <div className="flex flex-wrap items-center gap-3 mb-4">
                        <Link
                          to={`/blog/category/${featuredArticle.categorySlug}`}
                          className="inline-flex items-center px-3.5 py-1 rounded-full bg-[#faecea] dark:bg-[#2d1a26] border border-[#e3c2bd] dark:border-pink-500/30 text-sm font-semibold text-[#8f2940] dark:text-rose-200 hover:bg-[#f5dcd8] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8f2940]"
                        >
                          {featuredArticle.category}
                        </Link>
                        <span className="text-sm font-medium text-[#4a323b] dark:text-stone-300">
                          Featured Guide • <time dateTime={featuredArticle.publishedAt}>{featuredArticle.publishedDisplay}</time>
                        </span>
                        <span className="inline-flex items-center gap-1 text-sm font-medium text-[#4a323b] dark:text-stone-300">
                          <Clock className="w-4 h-4 text-[#8f2940] dark:text-rose-300" aria-hidden="true" />
                          {featuredArticle.readTime}
                        </span>
                      </div>

                      <h2 className="font-editorial text-2xl sm:text-4xl text-stone-900 dark:text-stone-100 leading-tight mb-4">
                        <Link
                          to={`/blog/${featuredArticle.slug}`}
                          className="hover:text-[#8f2940] dark:hover:text-rose-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8f2940] rounded"
                        >
                          {featuredArticle.title}
                        </Link>
                      </h2>

                      <p className="text-base text-[#3d2832] dark:text-stone-200 leading-[1.6] line-clamp-3">
                        {featuredArticle.excerpt}
                      </p>
                    </div>

                    <div className="pt-5 border-t border-[#f3e4e1] dark:border-pink-500/15 flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <Link
                          to={`/therapists/${featuredArticle.authorSlug}`}
                          className="font-semibold text-base text-[#8f2940] dark:text-rose-200 hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8f2940] rounded"
                        >
                          {featuredArticle.author}
                        </Link>
                        <p className="text-sm text-[#4a323b] dark:text-stone-300">
                          {featuredArticle.authorQualification}
                        </p>
                      </div>

                      <Link
                        to={`/blog/${featuredArticle.slug}`}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-dustyRose hover:bg-dustyRose-hover text-white font-semibold text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#8f2940]"
                      >
                        <span>Read full article</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </article>
              </section>
            )}

            {/* Articles Grid */}
            {gridArticles.length > 0 && (
              <section aria-label="Wellness articles list" className="mb-12">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                  {gridArticles.map((article) => {
                    const isBroken = !!brokenImages[article.slug];
                    return (
                      <article
                        key={article.slug}
                        className="bg-white dark:bg-[#23151e] rounded-[2rem] border border-[#e8d5d1] dark:border-pink-500/20 shadow-sm overflow-hidden flex flex-col hover:shadow-md transition-shadow"
                      >
                        <Link
                          to={`/blog/${article.slug}`}
                          tabIndex={-1}
                          aria-hidden="true"
                          className="block aspect-[16/10] w-full bg-[#faecea] dark:bg-[#2d1a26] overflow-hidden"
                        >
                          {!isBroken ? (
                            <img
                              src={article.imageUrl}
                              alt=""
                              width={600}
                              height={375}
                              loading="lazy"
                              decoding="async"
                              onError={() =>
                                setBrokenImages((prev) => ({ ...prev, [article.slug]: true }))
                              }
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center p-6">
                              <BookOpen className="w-10 h-10 text-[#8f2940] dark:text-rose-300" aria-hidden="true" />
                            </div>
                          )}
                        </Link>

                        <div className="p-6 sm:p-7 flex flex-col flex-1 justify-between gap-5">
                          <div>
                            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                              <Link
                                to={`/blog/category/${article.categorySlug}`}
                                className="inline-flex items-center px-3 py-1 rounded-full bg-[#faecea] dark:bg-[#2d1a26] border border-[#e3c2bd] dark:border-pink-500/30 text-sm font-semibold text-[#8f2940] dark:text-rose-200 hover:bg-[#f5dcd8] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8f2940]"
                              >
                                {article.category}
                              </Link>
                              <span className="inline-flex items-center gap-1 text-sm font-medium text-[#4a323b] dark:text-stone-300">
                                <Clock className="w-3.5 h-3.5 text-[#8f2940] dark:text-rose-300" aria-hidden="true" />
                                {article.readTime}
                              </span>
                            </div>

                            {featuredArticle ? (
                              <h3 className="font-editorial text-xl sm:text-2xl text-stone-900 dark:text-stone-100 leading-snug mb-3">
                                <Link
                                  to={`/blog/${article.slug}`}
                                  className="hover:text-[#8f2940] dark:hover:text-rose-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8f2940] rounded"
                                >
                                  {article.title}
                                </Link>
                              </h3>
                            ) : (
                              <h2 className="font-editorial text-xl sm:text-2xl text-stone-900 dark:text-stone-100 leading-snug mb-3">
                                <Link
                                  to={`/blog/${article.slug}`}
                                  className="hover:text-[#8f2940] dark:hover:text-rose-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8f2940] rounded"
                                >
                                  {article.title}
                                </Link>
                              </h2>
                            )}

                            <p className="text-base text-[#3d2832] dark:text-stone-200 leading-[1.6] line-clamp-3">
                              {article.excerpt}
                            </p>
                          </div>

                          <div className="pt-4 border-t border-[#f3e4e1] dark:border-pink-500/15 space-y-3">
                            <div className="flex items-center justify-between gap-2 text-sm text-[#4a323b] dark:text-stone-300">
                              <Link
                                to={`/therapists/${article.authorSlug}`}
                                className="font-semibold text-[#8f2940] dark:text-rose-200 hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8f2940] rounded"
                              >
                                {article.author}
                              </Link>
                              <time dateTime={article.publishedAt}>{article.publishedDisplay}</time>
                            </div>

                            <div className="flex items-center justify-between gap-2 text-sm">
                              <span className="text-[#4a323b] dark:text-stone-300">
                                {article.authorQualification}
                              </span>
                              <Link
                                to={`/blog/${article.slug}`}
                                className="inline-flex items-center gap-1 font-semibold text-[#8f2940] dark:text-rose-200 hover:underline underline-offset-4 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8f2940] rounded"
                              >
                                <span>Read more</span>
                                <ArrowRight className="w-4 h-4" aria-hidden="true" />
                              </Link>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Crawlable Pagination */}
            {totalPages > 1 && (
              <nav aria-label="Blog pagination" className="flex items-center justify-center gap-3 mb-14">
                {safePage > 1 && (
                  <Link
                    to={
                      safePage === 2
                        ? urlQuery
                          ? `${basePath}?q=${encodeURIComponent(urlQuery)}`
                          : basePath
                        : `${basePath}?${new URLSearchParams({
                            ...(urlQuery ? { q: urlQuery } : {}),
                            page: String(safePage - 1)
                          }).toString()}`
                    }
                    className="px-5 py-2.5 rounded-full bg-white dark:bg-[#23151e] border border-[#e3c2bd] dark:border-pink-500/30 text-sm font-semibold text-[#8f2940] dark:text-rose-200 hover:bg-[#faecea] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8f2940]"
                  >
                    ← Previous
                  </Link>
                )}

                {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => {
                  const target =
                    pageNum === 1
                      ? urlQuery
                        ? `${basePath}?q=${encodeURIComponent(urlQuery)}`
                        : basePath
                      : `${basePath}?${new URLSearchParams({
                          ...(urlQuery ? { q: urlQuery } : {}),
                          page: String(pageNum)
                        }).toString()}`;
                  return (
                    <Link
                      key={pageNum}
                      to={target}
                      aria-current={safePage === pageNum ? 'page' : undefined}
                      className={`w-10 h-10 rounded-full inline-flex items-center justify-center text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8f2940] ${
                        safePage === pageNum
                          ? 'bg-dustyRose text-white shadow-sm'
                          : 'bg-white dark:bg-[#23151e] border border-[#e3c2bd] dark:border-pink-500/30 text-[#8f2940] dark:text-rose-200 hover:bg-[#faecea]'
                      }`}
                    >
                      {pageNum}
                    </Link>
                  );
                })}

                {safePage < totalPages && (
                  <Link
                    to={`${basePath}?${new URLSearchParams({
                      ...(urlQuery ? { q: urlQuery } : {}),
                      page: String(safePage + 1)
                    }).toString()}`}
                    className="px-5 py-2.5 rounded-full bg-white dark:bg-[#23151e] border border-[#e3c2bd] dark:border-pink-500/30 text-sm font-semibold text-[#8f2940] dark:text-rose-200 hover:bg-[#faecea] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8f2940]"
                  >
                    Next →
                  </Link>
                )}
              </nav>
            )}
          </>
        )}

        {/* Talk to a Therapist Conversion Block */}
        <section
          aria-label="Talk to a therapist"
          className="mb-14 p-8 sm:p-10 rounded-[2rem] bg-[#faecea] dark:bg-[#2d1a26] border border-[#e3c2bd] dark:border-pink-500/30 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6"
        >
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#8f2940] dark:text-rose-200 mb-2">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              Licensed Therapists • Confidential Sessions
            </span>
            <h2 className="font-editorial text-2xl sm:text-3xl text-stone-900 dark:text-stone-100 mb-2">
              Talk to a Therapist When You Are Ready
            </h2>
            <p className="text-base text-[#3d2832] dark:text-stone-200 leading-[1.6]">
              Whether you are navigating daily anxiety, burnout recovery, grief, or family boundaries, a calm 15-minute introduction call helps you find the right clinical fit.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <Link
              to="/book"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-dustyRose hover:bg-dustyRose-hover text-white font-semibold text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#8f2940]"
            >
              <HeartHandshake className="w-4 h-4" aria-hidden="true" />
              <span>Book a Free 15-Min Consultation</span>
            </Link>
            <Link
              to="/therapists"
              className="text-sm font-semibold text-[#8f2940] dark:text-rose-200 underline underline-offset-4 hover:text-[#6e1c2f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8f2940] rounded px-2 py-1"
            >
              Meet our therapists
            </Link>
          </div>
        </section>

        {/* Weekly Wellness Newsletter Section */}
        <section
          aria-labelledby="newsletter-heading"
          className="max-w-3xl mx-auto p-8 sm:p-10 rounded-[2rem] bg-white dark:bg-[#23151e] border border-[#e8d5d1] dark:border-pink-500/20 shadow-sm text-center"
        >
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#faecea] dark:bg-[#2d1a26] text-[#8f2940] dark:text-rose-200 mb-4">
            <Mail className="w-6 h-6" aria-hidden="true" />
          </div>

          <h2 id="newsletter-heading" className="font-editorial text-2xl sm:text-3xl text-stone-900 dark:text-stone-100 mb-2">
            Weekly Notes for a Calmer Mind
          </h2>
          <p className="text-base text-[#4a323b] dark:text-stone-300 leading-[1.6] max-w-xl mx-auto mb-6">
            Receive thoughtful essays, grounding exercises, and compassionate guidance directly from our clinical team.
          </p>

          <form onSubmit={handleNewsletterSubmit} noValidate className="max-w-lg mx-auto space-y-3">
            <div className="flex flex-col sm:flex-row gap-3">
              <label htmlFor="newsletter-email" className="sr-only">
                Email address for weekly wellness newsletter
              </label>
              <input
                id="newsletter-email"
                type="email"
                value={newsletterEmail}
                onChange={(e) => {
                  setNewsletterEmail(e.target.value);
                  if (newsletterStatus === 'error' || newsletterStatus === 'success') {
                    setNewsletterStatus('idle');
                    setNewsletterFeedback('');
                  }
                }}
                placeholder="you@example.com"
                disabled={newsletterStatus === 'loading'}
                className="flex-1 px-5 py-3.5 rounded-full bg-[#fcf4f2] dark:bg-[#1a1016] border border-[#e3c2bd] dark:border-pink-500/30 text-base text-stone-900 dark:text-stone-100 placeholder-[#6d505b] dark:placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-[#8f2940] disabled:opacity-60"
                required
              />
              <button
                type="submit"
                disabled={newsletterStatus === 'loading'}
                className="px-7 py-3.5 rounded-full bg-dustyRose hover:bg-dustyRose-hover text-white font-semibold text-sm shadow-sm transition-colors disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#8f2940]"
              >
                {newsletterStatus === 'loading' ? 'Subscribing...' : 'Subscribe'}
              </button>
            </div>

            <p className="text-sm text-[#4a323b] dark:text-stone-300 leading-[1.6]">
              We send one email a week. Unsubscribe anytime.{' '}
              <Link
                to="/privacy-policy"
                className="font-semibold text-[#8f2940] dark:text-rose-200 underline underline-offset-4 hover:text-[#6e1c2f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8f2940] rounded"
              >
                Privacy Policy
              </Link>
              .
            </p>

            <div aria-live="polite" className="min-h-[28px] pt-1">
              {newsletterFeedback && (
                <p
                  className={`inline-flex items-center gap-2 text-sm font-medium ${
                    newsletterStatus === 'success'
                      ? 'text-emerald-800 dark:text-emerald-300'
                      : newsletterStatus === 'error'
                      ? 'text-[#8f2940] dark:text-rose-200'
                      : 'text-[#4a323b] dark:text-stone-300'
                  }`}
                >
                  {newsletterStatus === 'success' && (
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  )}
                  {newsletterStatus === 'error' && (
                    <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>{newsletterFeedback}</span>
                </p>
              )}
            </div>
          </form>
        </section>
      </main>

      {/* Sticky Mobile CTA */}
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

export default Blog;
