import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  CheckCircle2,
  ArrowRight,
  Calendar,
  ArrowLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Clock,
  Video,
  Globe,
} from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';

const ServiceDetail = ({ slug }) => {
  const normalizedSlug = slug === 'couples-therapy' ? 'couples-counselling' : slug;
  const service =
    SITE_CONFIG.services.find((item) => item.slug === normalizedSlug) ||
    SITE_CONFIG.services[0];

  const [openFaq, setOpenFaq] = useState(0);
  const pageUrl = `${SITE_CONFIG.siteUrl}/services/${service.slug}`;

  const serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.title,
    serviceType: service.title,
    description: service.metaDescription,
    url: pageUrl,
    provider: {
      '@type': 'MedicalOrganization',
      name: SITE_CONFIG.brandName,
      url: SITE_CONFIG.siteUrl,
    },
    areaServed: {
      '@type': 'Country',
      name: 'India',
    },
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: `${SITE_CONFIG.siteUrl}/`,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Services',
        item: `${SITE_CONFIG.siteUrl}/services`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: service.title,
        item: pageUrl,
      },
    ],
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: service.faqs.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  };

  return (
    <>
      <Helmet>
        <title>{service.metaTitle}</title>
        <meta name="description" content={service.metaDescription} />
        <link rel="canonical" href={pageUrl} />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content={SITE_CONFIG.brandName} />
        <meta property="og:title" content={service.metaTitle} />
        <meta property="og:description" content={service.metaDescription} />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={service.image.src} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={service.metaTitle} />
        <meta name="twitter:description" content={service.metaDescription} />
        <meta name="twitter:image" content={service.image.src} />
        <script type="application/ld+json">{JSON.stringify(serviceSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumbSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>
      </Helmet>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 pb-24 space-y-10 overflow-x-hidden">
        {/* Visible Breadcrumb */}
        <nav aria-label="Breadcrumb" className="text-sm text-stone-700 dark:text-stone-300">
          <ol className="flex items-center gap-2 flex-wrap">
            <li>
              <Link to="/" className="font-medium text-[#8f2940] dark:text-rose-300 hover:underline">
                Home
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="w-4 h-4 text-stone-500" />
            </li>
            <li>
              <Link to="/services" className="font-medium text-[#8f2940] dark:text-rose-300 hover:underline">
                Services
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="w-4 h-4 text-stone-500" />
            </li>
            <li aria-current="page" className="font-semibold text-stone-900 dark:text-rose-100">
              {service.title}
            </li>
          </ol>
        </nav>

        <article className="bg-white dark:bg-[#1e111b] border border-[#ecd8d4] dark:border-pink-500/20 rounded-3xl p-6 sm:p-10 lg:p-12 card-soft-rose space-y-8">
          {/* Top Header & Feature Photo */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <span className="inline-block px-4 py-1.5 rounded-full bg-[#faecea] dark:bg-[#2a1725] text-[#8f2940] dark:text-rose-200 text-xs font-semibold uppercase tracking-[0.2em] border border-[#e3c3bd] dark:border-pink-500/30">
                {service.categoryTag}
              </span>

              <h1 className="font-editorial text-4xl sm:text-5xl italic font-normal text-stone-900 dark:text-rose-100 leading-tight">
                {service.h1}
              </h1>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-stone-700 dark:text-stone-300 pt-1">
                <span className="flex items-center gap-1.5">
                  <Clock aria-hidden="true" className="w-4 h-4 text-[#8f2940] dark:text-rose-300" />
                  {service.sessionLength}
                </span>
                <span className="flex items-center gap-1.5">
                  <Video aria-hidden="true" className="w-4 h-4 text-[#8f2940] dark:text-rose-300" />
                  {service.mode}
                </span>
                <span className="flex items-center gap-1.5">
                  <Globe aria-hidden="true" className="w-4 h-4 text-[#8f2940] dark:text-rose-300" />
                  {service.languages}
                </span>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-2xl overflow-hidden border-4 border-[#faecea] dark:border-[#2a1725] shadow-md aspect-[4/3]">
              <img
                src={service.image.src}
                alt={service.image.alt}
                width={service.image.width}
                height={service.image.height}
                loading="eager"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* 300+ Word Clinical Overview */}
          <section aria-labelledby="service-overview-heading" className="space-y-4 pt-6 border-t border-[#ecd8d4] dark:border-[#3e2237]">
            <h2 id="service-overview-heading" className="font-editorial text-2xl sm:text-3xl italic text-stone-900 dark:text-rose-100 font-normal">
              Understanding {service.title}
            </h2>
            {service.bodyParagraphs.map((para, idx) => (
              <p key={idx} className="text-base leading-[1.6] text-stone-700 dark:text-stone-200">
                {para}
              </p>
            ))}
          </section>

          {/* Who This Is For */}
          <section aria-labelledby="who-for-heading" className="space-y-3 pt-6 border-t border-[#ecd8d4] dark:border-[#3e2237]">
            <h2 id="who-for-heading" className="font-editorial text-2xl sm:text-3xl italic text-stone-900 dark:text-rose-100 font-normal">
              Who This Is For
            </h2>
            <ul className="space-y-3 text-base leading-[1.6] text-stone-700 dark:text-stone-200">
              {service.whoThisIsFor.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <CheckCircle2 aria-hidden="true" className="w-5 h-5 text-[#8f2940] dark:text-rose-300 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* What To Expect */}
          <section aria-labelledby="what-expect-heading" className="space-y-4 pt-6 border-t border-[#ecd8d4] dark:border-[#3e2237]">
            <h2 id="what-expect-heading" className="font-editorial text-2xl sm:text-3xl italic text-stone-900 dark:text-rose-100 font-normal">
              What to Expect in Sessions
            </h2>
            <ol className="space-y-3 text-base leading-[1.6] text-stone-700 dark:text-stone-200">
              {service.whatToExpect.map((step, idx) => (
                <li key={step} className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#faecea] dark:bg-[#2a1725] border border-[#e3c3bd] dark:border-pink-500/30 text-[#8f2940] dark:text-rose-200 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </section>

          {/* Matched Therapist Link */}
          <div className="p-5 rounded-2xl bg-[#fbf4f2] dark:bg-[#261322] border border-[#e3c3bd] dark:border-pink-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#8f2940] dark:text-rose-300">
                Recommended Clinician
              </p>
              <p className="text-base font-semibold text-stone-900 dark:text-rose-100 mt-0.5">
                {service.therapistName}
              </p>
            </div>
            <Link
              to={`/therapists/${service.therapistSlug}`}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#8f2940] dark:text-rose-300 hover:underline"
            >
              <span>View clinician profile</span>
              <ArrowRight aria-hidden="true" className="w-4 h-4" />
            </Link>
          </div>

          {/* Related FAQ */}
          <section aria-labelledby="service-faq-heading" className="space-y-4 pt-6 border-t border-[#ecd8d4] dark:border-[#3e2237]">
            <h2 id="service-faq-heading" className="font-editorial text-2xl sm:text-3xl italic text-stone-900 dark:text-rose-100 font-normal">
              Common Questions
            </h2>
            <div className="space-y-3">
              {service.faqs.map((faq, idx) => {
                const isOpen = openFaq === idx;
                const btnId = `svc-faq-btn-${idx}`;
                const panelId = `svc-faq-panel-${idx}`;
                return (
                  <div
                    key={faq.q}
                    className="rounded-2xl border border-[#ecd8d4] dark:border-[#3e2237] overflow-hidden"
                  >
                    <button
                      id={btnId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="w-full p-4 sm:p-5 text-left flex items-center justify-between gap-4 font-editorial text-lg text-stone-900 dark:text-rose-100 hover:text-[#8f2940] cursor-pointer"
                    >
                      <span>{faq.q}</span>
                      {isOpen ? (
                        <ChevronUp aria-hidden="true" className="w-5 h-5 text-[#8f2940] dark:text-rose-300 shrink-0" />
                      ) : (
                        <ChevronDown aria-hidden="true" className="w-5 h-5 text-stone-600 dark:text-stone-300 shrink-0" />
                      )}
                    </button>
                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={btnId}
                      className={
                        isOpen
                          ? 'block px-4 sm:px-5 pb-4 pt-2 text-base leading-[1.6] text-stone-700 dark:text-stone-300 border-t border-[#faecea] dark:border-[#3e2237]'
                          : 'hidden px-4 sm:px-5 pb-4 pt-2 text-base leading-[1.6] text-stone-700 dark:text-stone-300 border-t border-[#faecea] dark:border-[#3e2237]'
                      }
                    >
                      {faq.a}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Booking CTA */}
          <div className="pt-4 flex flex-wrap items-center gap-5">
            <Link
              to={`/book?doctor=${encodeURIComponent(service.therapistName)}`}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-dustyRose hover:bg-dustyRose-hover text-white text-xs font-semibold uppercase tracking-widest shadow-md shadow-dustyRose/25 transition-all"
            >
              <Calendar aria-hidden="true" className="w-4 h-4" />
              <span>{service.bookCtaLabel}</span>
            </Link>
            <Link
              to="/therapists"
              className="text-sm font-semibold text-[#8f2940] dark:text-rose-300 hover:underline"
            >
              Meet the therapists
            </Link>
            <Link
              to="/services"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-700 dark:text-stone-300 hover:underline ml-auto"
            >
              <ArrowLeft aria-hidden="true" className="w-4 h-4" />
              <span>All services</span>
            </Link>
          </div>
        </article>
      </div>
    </>
  );
};

export default ServiceDetail;
