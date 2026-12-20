import React from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ChevronRight, ShieldCheck, Mail, Lock } from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';

const PrivacyPolicy = () => {
  const canonicalUrl = `${SITE_CONFIG.siteUrl}/privacy-policy`;

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_CONFIG.siteUrl },
      { '@type': 'ListItem', position: 2, name: 'Privacy Policy', item: canonicalUrl }
    ]
  };

  return (
    <div className="min-h-screen bg-[#fcf4f2] dark:bg-[#1a1016] text-stone-900 dark:text-stone-100 pb-20">
      <Helmet>
        <title>Privacy Policy | MindEase Wellness Sanctuary</title>
        <meta
          name="description"
          content="Read how MindEase Wellness Sanctuary protects your therapy confidentiality, personal information, and weekly wellness newsletter preferences."
        />
        <link rel="canonical" href={canonicalUrl} />
        <meta property="og:title" content="Privacy Policy | MindEase Wellness Sanctuary" />
        <meta
          property="og:description"
          content="How MindEase protects therapy confidentiality, personal details, and weekly wellness newsletter preferences."
        />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json">{JSON.stringify(breadcrumbSchema)}</script>
      </Helmet>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12">
        <nav aria-label="Breadcrumb" className="mb-8">
          <ol className="flex items-center gap-2 text-sm text-[#4a323b] dark:text-stone-300">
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
            <li aria-current="page" className="font-semibold text-[#8f2940] dark:text-rose-200">
              Privacy Policy
            </li>
          </ol>
        </nav>

        <header className="mb-10">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#faecea] dark:bg-[#2d1a26] border border-[#e3c2bd] dark:border-pink-500/30 text-sm font-semibold text-[#8f2940] dark:text-rose-200 mb-4">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            Privacy &amp; Confidentiality
          </span>
          <h1 className="font-editorial text-4xl sm:text-5xl text-stone-900 dark:text-stone-100 leading-tight mb-4">
            Privacy Policy &amp; Newsletter Consent
          </h1>
          <p className="text-base sm:text-lg text-[#4a323b] dark:text-stone-300 leading-[1.6]">
            Your trust matters deeply to us. Below is a clear summary of how {SITE_CONFIG.brandName} handles contact details, weekly journal updates, and counselling privacy.
          </p>
        </header>

        <div className="space-y-8">
          <section className="p-7 sm:p-9 rounded-[2rem] bg-white dark:bg-[#23151e] border border-[#e8d5d1] dark:border-pink-500/20 shadow-sm">
            <h2 className="font-editorial text-2xl sm:text-3xl text-stone-900 dark:text-stone-100 mb-3 flex items-center gap-2.5">
              <Mail className="w-5 h-5 text-[#8f2940] dark:text-rose-300" aria-hidden="true" />
              Weekly Wellness Newsletter
            </h2>
            <p className="text-base text-[#3d2832] dark:text-stone-200 leading-[1.6] mb-3">
              When you subscribe through our Wellness Journal page, we collect only your email address to send one weekly wellness letter containing new articles and reflection prompts.
            </p>
            <p className="text-base text-[#3d2832] dark:text-stone-200 leading-[1.6]">
              We never sell, rent, or trade subscriber email addresses with third parties. You can unsubscribe anytime by replying to an email or contacting us at{' '}
              <a
                href={`mailto:${SITE_CONFIG.email}`}
                className="font-semibold text-[#8f2940] dark:text-rose-200 underline underline-offset-4 hover:text-[#6e1c2f]"
              >
                {SITE_CONFIG.email}
              </a>
              .
            </p>
          </section>

          <section className="p-7 sm:p-9 rounded-[2rem] bg-white dark:bg-[#23151e] border border-[#e8d5d1] dark:border-pink-500/20 shadow-sm">
            <h2 className="font-editorial text-2xl sm:text-3xl text-stone-900 dark:text-stone-100 mb-3 flex items-center gap-2.5">
              <Lock className="w-5 h-5 text-[#8f2940] dark:text-rose-300" aria-hidden="true" />
              Clinical Session Confidentiality
            </h2>
            <p className="text-base text-[#3d2832] dark:text-stone-200 leading-[1.6] mb-3">
              Counselling conversations, intake notes, and appointment requests are handled confidentially in accordance with professional ethical standards. Information is shared only with your explicit consent or where required by law to protect safety.
            </p>
            <p className="text-base text-[#3d2832] dark:text-stone-200 leading-[1.6]">
              Articles published in our Wellness Journal are for educational purposes only and are not a substitute for professional diagnosis or emergency care. For urgent mental health support in India, please call{' '}
              <span className="font-semibold text-[#8f2940] dark:text-rose-200">Tele-MANAS {SITE_CONFIG.crisisHelpline.number}</span>.
            </p>
          </section>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link
              to="/blog"
              className="inline-flex items-center px-6 py-3 rounded-full bg-dustyRose hover:bg-dustyRose-hover text-white font-semibold text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#8f2940]"
            >
              Back to Wellness Journal
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center px-6 py-3 rounded-full bg-white dark:bg-[#23151e] border border-[#b4536a] dark:border-pink-400/50 text-[#8f2940] dark:text-rose-200 font-semibold text-sm hover:bg-[#faecea] dark:hover:bg-[#2d1a26] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8f2940]"
            >
              Contact Sanctuary Team
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
};

export default PrivacyPolicy;
