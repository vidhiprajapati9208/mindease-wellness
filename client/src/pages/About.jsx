import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  Heart,
  ShieldCheck,
  Award,
  Users,
  ArrowRight,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Calendar,
} from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';
import TherapistAvatar from '../components/TherapistAvatar';

const ABOUT_FAQS = [
  {
    q: 'Are MindEase therapists licensed and qualified?',
    a: 'Yes. Sessions at MindEase are led by qualified mental health professionals—including clinical psychologists, licensed marriage and family therapists, and clinical social workers—trained in evidence-based care.',
  },
  {
    q: 'What therapy approaches do you use at MindEase?',
    a: 'Our clinicians integrate Cognitive Behavioral Therapy (CBT), Acceptance & Commitment Therapy (ACT), and mindfulness-based somatic practices tailored to anxiety, depression, trauma, and relationship concerns.',
  },
  {
    q: 'Are online counselling sessions private and confidential?',
    a: 'Yes. Personal intake records and online consultations are handled through encrypted connections with strict clinical confidentiality protocols.',
  },
  {
    q: 'How can I get immediate crisis support in India?',
    a: `MindEase provides scheduled therapy rather than emergency care. For immediate 24/7 free mental health support in India, call Tele-MANAS at ${SITE_CONFIG.crisisHelpline.number} or ${SITE_CONFIG.crisisHelpline.tollFree}.`,
  },
];

const APPROACH_ITEMS = [
  {
    name: 'Cognitive Behavioral Therapy (CBT)',
    summary:
      'Practical, structured tools to identify anxious thought loops, ease panic symptoms, and build grounded daily coping habits.',
    href: '/services/anxiety-therapy',
    linkLabel: 'Explore anxiety therapy with CBT',
  },
  {
    name: 'Acceptance & Commitment Therapy (ACT)',
    summary:
      'Compassionate emotional processing to navigate grief, lift depressive heaviness, and reconnect with your personal values.',
    href: '/services/depression-counselling',
    linkLabel: 'Explore depression counselling with ACT',
  },
  {
    name: 'Mindfulness & Relational Care',
    summary:
      'Nervous-system regulation and emotionally safe dialogue to heal attachment strains and strengthen healthy boundaries.',
    href: '/services/couples-counselling',
    linkLabel: 'Explore couples and relational counselling',
  },
];

const PAGE_URL = `${SITE_CONFIG.siteUrl}/about`;
const PAGE_TITLE = 'About MindEase | Online Therapy & Mental Wellness';
const PAGE_DESCRIPTION =
  'Meet MindEase licensed therapists offering confidential online CBT, ACT, and mindfulness counselling for anxiety, depression, and couples.';

const aboutPageSchema = {
  '@context': 'https://schema.org',
  '@type': 'AboutPage',
  name: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  url: PAGE_URL,
  mainEntity: {
    '@id': `${SITE_CONFIG.siteUrl}/#organization`,
  },
};

const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': `${SITE_CONFIG.siteUrl}/#organization`,
  name: SITE_CONFIG.brandName,
  url: SITE_CONFIG.siteUrl,
  logo: SITE_CONFIG.logoUrl,
  email: SITE_CONFIG.email,
  address: {
    '@type': 'PostalAddress',
    streetAddress: SITE_CONFIG.contact.addressLine1,
    addressLocality: SITE_CONFIG.contact.city,
    addressRegion: SITE_CONFIG.contact.region,
    postalCode: SITE_CONFIG.contact.postalCode,
    addressCountry: SITE_CONFIG.contact.country,
  },
  contactPoint: [
    {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      telephone: SITE_CONFIG.contact.phoneDisplay,
      email: SITE_CONFIG.email,
      areaServed: 'IN',
      availableLanguage: ['English', 'Hindi'],
    },
  ],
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
      name: 'About',
      item: PAGE_URL,
    },
  ],
};

const faqPageSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: ABOUT_FAQS.map((item) => ({
    '@type': 'Question',
    name: item.q,
    acceptedAnswer: {
      '@type': 'Answer',
      text: item.a,
    },
  })),
};

const About = () => {
  const [openFaq, setOpenFaq] = useState(0);
  const [team, setTeam] = useState([]);
  const { aboutStoryImage, credentialsStrip } = SITE_CONFIG;

  useEffect(() => {
    api
      .get('/therapists')
      .then((res) => {
        if (Array.isArray(res.data)) setTeam(res.data.slice(0, 3));
      })
      .catch(() => setTeam([]));
  }, []);

  return (
    <>
      <Helmet>
        <title>{PAGE_TITLE}</title>
        <meta name="description" content={PAGE_DESCRIPTION} />
        <link rel="canonical" href={PAGE_URL} />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content={SITE_CONFIG.brandName} />
        <meta property="og:title" content={PAGE_TITLE} />
        <meta property="og:description" content={PAGE_DESCRIPTION} />
        <meta property="og:url" content={PAGE_URL} />
        <meta property="og:image" content={aboutStoryImage.src} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={PAGE_TITLE} />
        <meta name="twitter:description" content={PAGE_DESCRIPTION} />
        <meta name="twitter:image" content={aboutStoryImage.src} />
        <script type="application/ld+json">{JSON.stringify(aboutPageSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(organizationSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumbSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(faqPageSchema)}</script>
      </Helmet>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 pb-20 space-y-20 overflow-x-hidden">
        {/* Visible Breadcrumb */}
        <nav aria-label="Breadcrumb" className="text-sm text-stone-700 dark:text-stone-300">
          <ol className="flex items-center gap-2 flex-wrap">
            <li>
              <Link
                to="/"
                className="font-medium text-[#8f2940] dark:text-rose-300 hover:underline"
              >
                Home
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="w-4 h-4 text-stone-500" />
            </li>
            <li aria-current="page" className="font-semibold text-stone-900 dark:text-rose-100">
              About
            </li>
          </ol>
        </nav>

        {/* Editorial Header Section (with >=24px spacing below header & breadcrumb) */}
        <section aria-labelledby="about-hero-heading" className="text-center max-w-4xl mx-auto space-y-5 mt-6">
          <div className="inline-block px-4 py-1.5 rounded-full bg-[#faecea] dark:bg-[#2a1725] text-[#8f2940] dark:text-rose-200 text-xs font-semibold uppercase tracking-[0.2em] border border-[#e3c3bd] dark:border-pink-500/30">
            Our Sanctuary &amp; Core Mission
          </div>

          <h1
            id="about-hero-heading"
            className="font-editorial text-4xl sm:text-5xl lg:text-6xl italic font-normal text-stone-900 dark:text-rose-100 tracking-tight leading-[1.15]"
          >
            About MindEase: Compassionate Online Therapy &amp; Counselling
          </h1>

          <p className="font-editorial italic text-2xl sm:text-3xl text-[#8f2940] dark:text-rose-200 leading-snug">
            Nurturing the beauty of emotional healing
          </p>

          <p className="text-stone-700 dark:text-stone-200 text-base leading-[1.6] max-w-2xl mx-auto font-normal">
            Seeking support is an act of quiet strength. MindEase Wellness Sanctuary brings together{' '}
            <Link to="/therapists" className="font-semibold text-[#8f2940] dark:text-rose-300 underline hover:opacity-80">
              experienced licensed therapists
            </Link>{' '}
            and gentle, evidence-based care for{' '}
            <Link to="/services/anxiety-therapy" className="font-semibold text-[#8f2940] dark:text-rose-300 underline hover:opacity-80">
              anxiety therapy
            </Link>
            ,{' '}
            <Link to="/services/depression-counselling" className="font-semibold text-[#8f2940] dark:text-rose-300 underline hover:opacity-80">
              depression counselling
            </Link>
            , and{' '}
            <Link to="/services/couples-counselling" className="font-semibold text-[#8f2940] dark:text-rose-300 underline hover:opacity-80">
              couples counselling
            </Link>
            .
          </p>
        </section>

        {/* E-E-A-T Credentials Strip */}
        <section
          aria-label="Clinical care standards"
          className="rounded-2xl bg-[#fbf2f0] dark:bg-[#1e111b] border border-[#e3c3bd] dark:border-[#3e2237] px-5 py-5 sm:px-8"
        >
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
            <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-base font-semibold text-stone-900 dark:text-rose-100">
              {credentialsStrip.items.map((item) => (
                <li key={item} className="inline-flex items-center gap-2">
                  <CheckCircle2 aria-hidden="true" className="w-4 h-4 text-[#8f2940] dark:text-rose-300 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="text-xs sm:text-sm text-[#5c404d] dark:text-stone-300 font-medium">
              {credentialsStrip.registrationPlaceholder}
            </p>
          </div>
        </section>

        {/* "How We Started" Sanctuary Card */}
        <section
          aria-labelledby="story-heading"
          className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12 items-center bg-white dark:bg-[#1e111b] border border-[#ecd8d4] dark:border-pink-500/20 card-soft-rose rounded-3xl p-5 sm:p-8 lg:p-14"
        >
          <figure className="space-y-2">
            <div className="rounded-2xl overflow-hidden border-4 border-[#faecea] dark:border-[#2a1725] shadow-lg">
              <img
                src={aboutStoryImage.src}
                alt={aboutStoryImage.alt}
                width={aboutStoryImage.width}
                height={aboutStoryImage.height}
                loading="eager"
                decoding="async"
                className="w-full h-72 sm:h-96 object-cover hover:scale-105 transition-transform duration-700"
              />
            </div>
            <figcaption className="text-xs text-[#5c404d] dark:text-stone-400 text-center">
              {aboutStoryImage.caption}
            </figcaption>
          </figure>

          <div className="space-y-6">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#8f2940] dark:text-rose-300">
              Origins of MindEase
            </p>
            <h2
              id="story-heading"
              className="font-editorial text-3xl sm:text-4xl text-stone-900 dark:text-rose-100 italic font-normal"
            >
              A sanctuary built for peace
            </h2>
            <p className="text-stone-700 dark:text-stone-200 text-base leading-[1.6] font-normal">
              Traditional mental healthcare can often feel rushed or clinical. We built MindEase to feel calm, human, and welcoming—whether you join an online video session from home or visit in person.
            </p>
            <p className="text-stone-700 dark:text-stone-300 text-base leading-[1.6] font-normal">
              Every session pairs structured clinical methods with unhurried listening, helping you move at a pace that honors your comfort and privacy. Learn more by browsing{' '}
              <Link to="/therapists" className="font-semibold text-[#8f2940] dark:text-rose-300 underline hover:opacity-80">
                our licensed clinical team
              </Link>
              .
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="p-5 rounded-2xl bg-[#fbf4f2] dark:bg-[#261322] border border-[#e3c3bd] dark:border-pink-500/20 space-y-2">
                <h3 className="flex items-center gap-2 text-[#8f2940] dark:text-rose-200 font-semibold text-base">
                  <Heart aria-hidden="true" className="w-4 h-4 fill-current shrink-0" />
                  <span>Compassionate Heart</span>
                </h3>
                <p className="text-base leading-[1.6] text-stone-800 dark:text-stone-200">
                  You are supported as a whole person, never reduced to a clinical label.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-[#fbf4f2] dark:bg-[#261322] border border-[#e3c3bd] dark:border-pink-500/20 space-y-2">
                <h3 className="flex items-center gap-2 text-[#8f2940] dark:text-rose-200 font-semibold text-base">
                  <ShieldCheck aria-hidden="true" className="w-4 h-4 shrink-0" />
                  <span>Sanctuary Confidentiality</span>
                </h3>
                <p className="text-base leading-[1.6] text-stone-800 dark:text-stone-200">
                  Encrypted sessions and private records ensure your healing stays confidential.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* "Our Approach" List (CBT, ACT, Mindfulness) */}
        <section aria-labelledby="approach-heading" className="space-y-10">
          <div className="text-center space-y-3 max-w-2xl mx-auto">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#8f2940] dark:text-rose-300">
              Clinical Methods
            </p>
            <h2
              id="approach-heading"
              className="font-editorial text-3xl sm:text-5xl text-stone-900 dark:text-rose-100 italic font-normal"
            >
              Our Approach to Evidence-Based Care
            </h2>
            <p className="text-stone-700 dark:text-stone-300 text-base leading-[1.6]">
              Each therapist adapts proven psychological frameworks to your goals and pace.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {APPROACH_ITEMS.map((item) => (
              <article
                key={item.name}
                className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#1e111b] border border-[#ecd8d4] dark:border-pink-500/20 card-soft-rose flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <h3 className="font-editorial text-2xl text-stone-900 dark:text-rose-100 italic font-normal">
                    {item.name}
                  </h3>
                  <p className="text-base leading-[1.6] text-stone-700 dark:text-stone-300">
                    {item.summary}
                  </p>
                </div>
                <Link
                  to={item.href}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#8f2940] dark:text-rose-300 hover:underline pt-2"
                >
                  <span>{item.linkLabel}</span>
                  <ArrowRight aria-hidden="true" className="w-4 h-4" />
                </Link>
              </article>
            ))}
          </div>
        </section>

        {/* "What Guides Us" Pillars */}
        <section aria-labelledby="pillars-heading" className="space-y-10">
          <div className="text-center space-y-3 max-w-2xl mx-auto">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#8f2940] dark:text-rose-300">
              Our Guiding Pillars
            </p>
            <h2
              id="pillars-heading"
              className="font-editorial text-3xl sm:text-5xl text-stone-900 dark:text-rose-100 italic font-normal"
            >
              Principles of Mindful Practice
            </h2>
            <p className="text-stone-700 dark:text-stone-300 text-base leading-[1.6]">
              Rooted in proven clinical science and elevated by genuine empathy and mindfulness.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <article className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#1e111b] border border-[#ecd8d4] dark:border-pink-500/20 card-soft-rose space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#faecea] dark:bg-[#2a1725] text-[#8f2940] dark:text-rose-200 flex items-center justify-center border border-[#e3c3bd] dark:border-pink-500/30">
                <Award aria-hidden="true" className="w-6 h-6" />
              </div>
              <h3 className="font-editorial text-2xl text-stone-900 dark:text-rose-100 font-normal">
                Evidence-Based Wisdom
              </h3>
              <p className="text-base text-stone-700 dark:text-stone-300 leading-[1.6] font-normal">
                Integrating CBT, ACT, and somatic grounding in our{' '}
                <Link to="/services/anxiety-therapy" className="font-semibold text-[#8f2940] dark:text-rose-300 underline hover:opacity-80">
                  anxiety therapy programs
                </Link>{' '}
                tailored to your life story.
              </p>
            </article>

            <article className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#1e111b] border border-[#ecd8d4] dark:border-pink-500/20 card-soft-rose space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#faecea] dark:bg-[#2a1725] text-[#8f2940] dark:text-rose-200 flex items-center justify-center border border-[#e3c3bd] dark:border-pink-500/30">
                <Users aria-hidden="true" className="w-6 h-6" />
              </div>
              <h3 className="font-editorial text-2xl text-stone-900 dark:text-rose-100 font-normal">
                Inclusive Sanctuary
              </h3>
              <p className="text-base text-stone-700 dark:text-stone-300 leading-[1.6] font-normal">
                We welcome individuals and partners of all backgrounds into a non-judgmental space, including{' '}
                <Link to="/services/couples-counselling" className="font-semibold text-[#8f2940] dark:text-rose-300 underline hover:opacity-80">
                  couples and family counselling
                </Link>
                .
              </p>
            </article>

            <article className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#1e111b] border border-[#ecd8d4] dark:border-pink-500/20 card-soft-rose space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#faecea] dark:bg-[#2a1725] text-[#8f2940] dark:text-rose-200 flex items-center justify-center border border-[#e3c3bd] dark:border-pink-500/30">
                <Heart aria-hidden="true" className="w-6 h-6" />
              </div>
              <h3 className="font-editorial text-2xl text-stone-900 dark:text-rose-100 font-normal">
                Enduring Resilience
              </h3>
              <p className="text-base text-stone-700 dark:text-stone-300 leading-[1.6] font-normal">
                Through{' '}
                <Link to="/services/depression-counselling" className="font-semibold text-[#8f2940] dark:text-rose-300 underline hover:opacity-80">
                  depression counselling
                </Link>{' '}
                and self-compassion rituals, we help you build lasting inner clarity.
              </p>
            </article>
          </div>
        </section>

        {/* "Meet the Team" E-E-A-T Section */}
        <section aria-labelledby="team-heading" className="space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#ecd8d4] dark:border-[#3e2237] pb-4">
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#8f2940] dark:text-rose-300">
                Clinical Leadership
              </p>
              <h2
                id="team-heading"
                className="font-editorial text-3xl sm:text-4xl text-stone-900 dark:text-rose-100 italic font-normal"
              >
                Meet the Team
              </h2>
            </div>
            <Link
              to="/therapists"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#8f2940] dark:text-rose-300 hover:underline"
            >
              <span>View all therapist profiles</span>
              <ArrowRight aria-hidden="true" className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {team.length === 0 ? (
              <div className="col-span-full p-8 rounded-3xl bg-white dark:bg-[#1e111b] border border-[#ecd8d4] dark:border-pink-500/20 text-center text-sm text-stone-600 dark:text-stone-300">
                Approved MindEase therapists appear here once verified by clinic administration.{' '}
                <Link to="/therapists" className="font-semibold text-[#8f2940] dark:text-rose-300 underline">
                  Visit Therapists Directory
                </Link>
              </div>
            ) : (
              team.map((doc) => (
                <article
                  key={doc._id || doc.slug || doc.name}
                  className="bg-white dark:bg-[#1e111b] border border-[#ecd8d4] dark:border-pink-500/20 rounded-3xl p-6 text-center space-y-4 card-soft-rose flex flex-col justify-between"
                >
                  <div className="space-y-4">
                    <div className="w-28 h-28 rounded-full overflow-hidden mx-auto border-4 border-[#faecea] dark:border-[#381f32] shadow-md">
                      <TherapistAvatar
                        src={doc.imageUrl}
                        name={doc.name}
                        alt={`${doc.name}, ${doc.roleTitle || 'therapist'}`}
                        width={224}
                        height={224}
                      />
                    </div>
                    <div className="space-y-1">
                      <h3 className="font-editorial text-2xl text-stone-900 dark:text-rose-100 italic font-normal">
                        {doc.name}
                      </h3>
                      <p className="text-sm font-semibold text-[#8f2940] dark:text-rose-300">
                        {doc.qualification}
                      </p>
                      <p className="text-base text-stone-700 dark:text-stone-300 leading-[1.6]">
                        {doc.experience}+ years clinical experience • {doc.specialization}
                      </p>
                    </div>
                  </div>

                  <div className="pt-2">
                    <Link
                      to={`/therapists/${doc.slug}`}
                      className="inline-flex items-center justify-center gap-1.5 text-sm font-semibold text-[#8f2940] dark:text-rose-300 hover:underline"
                    >
                      <span>Read {doc.name.replace(/^Dr\.\s+/i, '').split(' ')[0]}&apos;s full profile</span>
                      <ArrowRight aria-hidden="true" className="w-4 h-4" />
                    </Link>
                  </div>
                </article>
              ))
            )}
          </div>
        </section>

        {/* Short FAQ Section with FAQPage Schema */}
        <section aria-labelledby="about-faq-heading" className="max-w-4xl mx-auto space-y-8">
          <div className="text-center space-y-2">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#8f2940] dark:text-rose-300">
              Clarity &amp; Trust
            </p>
            <h2
              id="about-faq-heading"
              className="font-editorial text-3xl sm:text-4xl text-stone-900 dark:text-rose-100 italic font-normal"
            >
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3">
            {ABOUT_FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              const btnId = `about-faq-btn-${idx}`;
              const panelId = `about-faq-panel-${idx}`;
              return (
                <div
                  key={faq.q}
                  className="bg-white dark:bg-[#1e111b] rounded-2xl border border-[#ecd8d4] dark:border-[#3e2237] overflow-hidden shadow-sm"
                >
                  <button
                    id={btnId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full p-5 text-left flex items-center justify-between gap-4 font-editorial italic text-lg sm:text-xl text-stone-900 dark:text-rose-100 hover:text-[#8f2940] dark:hover:text-rose-300 transition-colors cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    {isOpen ? (
                      <ChevronUp aria-hidden="true" className="w-5 h-5 text-[#8f2940] dark:text-rose-300 shrink-0" />
                    ) : (
                      <ChevronDown aria-hidden="true" className="w-5 h-5 text-stone-600 dark:text-stone-300 shrink-0" />
                    )}
                  </button>
                  {isOpen && (
                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={btnId}
                      className="px-5 pb-5 text-base leading-[1.6] text-stone-700 dark:text-stone-300 border-t border-[#faecea] dark:border-[#3e2237] pt-3"
                    >
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Bottom Conversion CTA — matches header primary CTA wording and link */}
        <section
          aria-labelledby="about-cta-heading"
          className="rounded-3xl bg-gradient-to-r from-[#faecea] via-[#fbf2f0] to-[#faecea] dark:from-[#200f1c] dark:via-[#2a1725] dark:to-[#200f1c] border border-[#ecd8d4] dark:border-pink-500/30 p-8 sm:p-14 text-center space-y-6"
        >
          <span className="text-2xl block" aria-hidden="true">🌸</span>
          <h2
            id="about-cta-heading"
            className="font-editorial text-3xl sm:text-4xl italic text-stone-900 dark:text-rose-100 font-normal"
          >
            Begin your journey toward inner peace
          </h2>
          <p className="text-base leading-[1.6] text-stone-700 dark:text-stone-200 max-w-xl mx-auto">
            Our licensed therapists are here to guide you with gentleness, warmth, and clinical expertise.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6">
            <Link
              to="/book"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-dustyRose hover:bg-dustyRose-hover text-white text-xs font-semibold uppercase tracking-widest shadow-md shadow-dustyRose/25 hover:scale-105 active:scale-95 transition-all"
            >
              <Calendar aria-hidden="true" className="w-4 h-4" />
              <span>Book a Session</span>
            </Link>
            <Link
              to="/therapists"
              className="inline-flex items-center gap-1.5 text-base font-semibold text-[#8f2940] dark:text-rose-300 hover:underline"
            >
              <span>Meet our therapists</span>
              <ArrowRight aria-hidden="true" className="w-4 h-4" />
            </Link>
          </div>
        </section>
      </div>
    </>
  );
};

export default About;
