import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  ArrowRight,
  Brain,
  Heart,
  Sparkles,
  Users,
  ShieldCheck,
  Calendar,
  Clock,
  Video,
  Globe,
  Phone,
} from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';

const ICON_BY_SLUG = {
  'anxiety-therapy': Brain,
  'stress-burnout-recovery': Sparkles,
  'depression-counselling': Heart,
  'couples-counselling': Users,
  'trauma-grief-recovery': ShieldCheck,
};

const SERVICE_FAQS = [
  {
    q: 'What actually happens in a first session?',
    a: 'Your first session is gentle and pressure-free. Your clinician listens to what brought you to counselling, learns about your daily routine and comfort level, and helps outline clear goals at your pace.',
  },
  {
    q: 'How long does a typical course of therapy take?',
    a: 'Duration depends on your goals and personal history. Some clients focus on practical tools over several structured sessions, while others prefer ongoing support during life transitions.',
  },
  {
    q: 'How do online video sessions compare with in-person counselling?',
    a: 'Both formats follow the same clinical care standards. Online video counselling lets you connect privately from home anywhere in India, while in-person sessions are offered at our clinic location.',
  },
  {
    q: 'What are your session fees and cancellation policy?',
    a: 'Standard session fees are listed as editable placeholders on each service and clinician profile. Rescheduling or cancelling is flexible when requested in advance through your patient portal.',
  },
  {
    q: 'Is my personal story and session information kept private?',
    a: 'Yes. Consultations and intake details are handled confidentially over encrypted connections, with clear clinical safety exceptions explained at the start of care.',
  },
  {
    q: 'How do I choose the right therapist for my needs?',
    a: 'You can browse clinicians by concern, qualification, and language on our therapists directory, or book a free 15-minute consultation if you would like help choosing.',
  },
  {
    q: 'What if I need urgent mental health support right now?',
    a: `MindEase provides scheduled therapy rather than emergency crisis intervention. For immediate 24/7 support in India, please call Tele-MANAS at ${SITE_CONFIG.crisisHelpline.number} or ${SITE_CONFIG.crisisHelpline.tollFree}.`,
  },
];

const PAGE_URL = `${SITE_CONFIG.siteUrl}/services`;
const PAGE_TITLE = 'Online Therapy & Counselling Services | MindEase India';
const PAGE_DESCRIPTION =
  'Explore confidential online anxiety therapy, depression counselling, stress recovery, couples counselling, and trauma care at MindEase.';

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
      item: PAGE_URL,
    },
  ],
};

const serviceSchemas = SITE_CONFIG.services.map((svc) => ({
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: svc.title,
  serviceType: svc.title,
  description: svc.shortDescription,
  url: `${SITE_CONFIG.siteUrl}/services/${svc.slug}`,
  provider: {
    '@type': 'MedicalOrganization',
    name: SITE_CONFIG.brandName,
    url: SITE_CONFIG.siteUrl,
  },
  areaServed: {
    '@type': 'Country',
    name: 'India',
  },
}));

const itemListSchema = {
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name: 'MindEase Clinical Counselling Services',
  itemListElement: SITE_CONFIG.services.map((svc, idx) => ({
    '@type': 'ListItem',
    position: idx + 1,
    url: `${SITE_CONFIG.siteUrl}/services/${svc.slug}`,
    name: svc.title,
  })),
};

const faqPageSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: SERVICE_FAQS.map((item) => ({
    '@type': 'Question',
    name: item.q,
    acceptedAnswer: {
      '@type': 'Answer',
      text: item.a,
    },
  })),
};

const Services = () => {
  const [openFaq, setOpenFaq] = useState(0);
  const navigate = useNavigate();

  const toggleFaq = (index) => {
    setOpenFaq(openFaq === index ? null : index);
  };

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
        <meta property="og:image" content={SITE_CONFIG.services[0]?.image?.src} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={PAGE_TITLE} />
        <meta name="twitter:description" content={PAGE_DESCRIPTION} />
        <meta name="twitter:image" content={SITE_CONFIG.services[0]?.image?.src} />
        {serviceSchemas.map((schema, idx) => (
          <script key={idx} type="application/ld+json">
            {JSON.stringify(schema)}
          </script>
        ))}
        <script type="application/ld+json">{JSON.stringify(itemListSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(faqPageSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumbSchema)}</script>
      </Helmet>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 pb-24 space-y-16 overflow-x-hidden">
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
            <li aria-current="page" className="font-semibold text-stone-900 dark:text-rose-100">
              Services
            </li>
          </ol>
        </nav>

        {/* Editorial Header */}
        <section aria-labelledby="services-hero-heading" className="text-center max-w-4xl mx-auto space-y-5 mt-4">
          <div className="inline-block px-4 py-1.5 rounded-full bg-[#faecea] dark:bg-[#2a1725] text-[#8f2940] dark:text-rose-200 text-xs font-semibold uppercase tracking-[0.2em] border border-[#e3c3bd] dark:border-pink-500/30">
            Curated Offerings &amp; Sanctuary Care
          </div>
          <h1
            id="services-hero-heading"
            className="font-editorial text-4xl sm:text-5xl lg:text-6xl italic font-normal text-stone-900 dark:text-rose-100 tracking-tight leading-[1.15]"
          >
            Online Therapy Services: Anxiety, Depression, Stress &amp; Couples Counselling
          </h1>
          <p className="font-editorial italic text-2xl sm:text-3xl text-[#8f2940] dark:text-rose-200 leading-snug">
            Nurturing care, tailored to your journey
          </p>
          <p className="text-stone-700 dark:text-stone-200 text-base leading-[1.6] max-w-2xl mx-auto font-normal">
            Healing is never one-size-fits-all. Explore our evidence-based counselling services designed to meet you with compassion, privacy, and steady clinical care.
          </p>
        </section>

        {/* Credentials Strip & Non-Emergency Notice */}
        <section aria-label="Care standards and crisis notice" className="space-y-3">
          <div className="rounded-2xl bg-[#fbf2f0] dark:bg-[#1e111b] border border-[#e3c3bd] dark:border-[#3e2237] px-5 py-4 text-center">
            <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-base font-semibold text-stone-900 dark:text-rose-100">
              {['Licensed therapists', 'Confidential sessions', 'Secure platform'].map((item) => (
                <li key={item} className="inline-flex items-center gap-2">
                  <CheckCircle2 aria-hidden="true" className="w-4 h-4 text-[#8f2940] dark:text-rose-300 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <p className="text-center text-sm text-[#5c202e] dark:text-pink-200 flex flex-wrap items-center justify-center gap-2 px-4">
            <Phone aria-hidden="true" className="w-4 h-4 text-[#8f2940] dark:text-rose-300 shrink-0" />
            <span>
              This is not an emergency service. If you are in crisis, call Tele-MANAS{' '}
              <a
                href={`tel:${SITE_CONFIG.crisisHelpline.number}`}
                className="font-bold underline text-[#8f2940] dark:text-rose-300"
              >
                {SITE_CONFIG.crisisHelpline.number}
              </a>
              .
            </span>
          </p>
        </section>

        {/* Alternating Image / Text Service Sections */}
        <div className="space-y-16">
          {SITE_CONFIG.services.map((service, index) => {
            const Icon = ICON_BY_SLUG[service.slug] || Heart;
            const imageFirst = index % 2 === 0;

            return (
              <section
                key={service.slug}
                aria-labelledby={`service-heading-${service.slug}`}
                className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center bg-white dark:bg-[#1e111b] border border-[#ecd8d4] dark:border-pink-500/20 card-soft-rose rounded-3xl p-6 sm:p-10 lg:p-14"
              >
                {/* Image Column */}
                <div
                  className={`rounded-2xl overflow-hidden border-4 border-[#faecea] dark:border-[#2a1725] shadow-lg aspect-[4/3] ${
                    imageFirst ? '' : 'order-1 lg:order-2'
                  }`}
                >
                  <img
                    src={service.image.src}
                    alt={service.image.alt}
                    width={service.image.width}
                    height={service.image.height}
                    loading={index === 0 ? 'eager' : 'lazy'}
                    decoding="async"
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                  />
                </div>

                {/* Content Column */}
                <div className={`space-y-5 ${imageFirst ? '' : 'order-2 lg:order-1'}`}>
                  <div className="flex items-center gap-2 text-[#8f2940] dark:text-rose-300 font-semibold text-xs uppercase tracking-widest">
                    <Icon aria-hidden="true" className="w-4 h-4 shrink-0" />
                    <span>{service.categoryTag}</span>
                  </div>

                  <h2
                    id={`service-heading-${service.slug}`}
                    className="font-editorial text-3xl sm:text-4xl text-stone-900 dark:text-rose-100 italic font-normal"
                  >
                    {service.title}
                  </h2>

                  <p className="text-stone-700 dark:text-stone-200 text-base leading-[1.6] font-normal">
                    {service.shortDescription}
                  </p>

                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[#8f2940] dark:text-rose-300 mb-3">
                      Key Focus Areas
                    </h3>
                    <ul className="space-y-2.5 text-base leading-[1.6] text-stone-700 dark:text-stone-200">
                      {service.highlights.map((bullet) => (
                        <li key={bullet} className="flex items-start gap-3">
                          <CheckCircle2 aria-hidden="true" className="w-5 h-5 text-[#8f2940] dark:text-rose-300 shrink-0 mt-0.5" />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Practical Session Info Row */}
                  <div className="rounded-2xl bg-[#fbf4f2] dark:bg-[#261322] border border-[#e3c3bd] dark:border-pink-500/20 p-4 space-y-2">
                    <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[#8f2940] dark:text-rose-300">
                      Session Details
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-stone-800 dark:text-stone-200">
                      <p className="flex items-center gap-2">
                        <Clock aria-hidden="true" className="w-4 h-4 text-[#8f2940] dark:text-rose-300 shrink-0" />
                        <span>{service.sessionLength}</span>
                      </p>
                      <p className="flex items-center gap-2">
                        <Video aria-hidden="true" className="w-4 h-4 text-[#8f2940] dark:text-rose-300 shrink-0" />
                        <span>{service.mode}</span>
                      </p>
                      <p className="flex items-center gap-2">
                        <Globe aria-hidden="true" className="w-4 h-4 text-[#8f2940] dark:text-rose-300 shrink-0" />
                        <span>{service.languages}</span>
                      </p>
                      <p className="sm:col-span-2 text-sm text-stone-700 dark:text-stone-300">
                        <strong className="text-stone-900 dark:text-rose-100">Typically helps with:</strong>{' '}
                        {service.typicallyHelpsWith}
                      </p>
                    </div>
                  </div>

                  {/* Internal Links: Dedicated Service Page & Matched Therapist */}
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
                    <a
                      href={`/services/${service.slug}`}
                      onClick={(e) => {
                        if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                          e.preventDefault();
                          navigate(`/services/${service.slug}`);
                        }
                      }}
                      className="inline-flex items-center gap-1.5 font-semibold text-[#8f2940] dark:text-rose-300 underline hover:opacity-80"
                    >
                      <span>{service.learnMoreLabel}</span>
                      <ArrowRight aria-hidden="true" className="w-4 h-4" />
                    </a>
                    <span className="text-stone-700 dark:text-stone-300">
                      Specialist:{' '}
                      <Link
                        to={`/therapists/${service.therapistSlug}`}
                        className="font-semibold text-[#8f2940] dark:text-rose-300 underline hover:opacity-80"
                      >
                        {service.therapistName}
                      </Link>
                    </span>
                  </div>

                  {/* Consistent Conversion CTA + Secondary Link */}
                  <div className="pt-2 flex flex-wrap items-center gap-4">
                    <Link
                      to={`/book?doctor=${encodeURIComponent(service.therapistName)}`}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-dustyRose hover:bg-dustyRose-hover text-white text-xs font-semibold uppercase tracking-widest shadow-md shadow-dustyRose/25 hover:scale-105 active:scale-95 transition-all"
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
                  </div>
                </div>
              </section>
            );
          })}
        </div>

        {/* Accordion FAQ Section (all answers present in HTML for crawlers) */}
        <section aria-labelledby="services-faq-heading" className="max-w-4xl mx-auto space-y-8 pt-6">
          <div className="text-center space-y-3">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#8f2940] dark:text-rose-300">
              Sanctuary Clarifications
            </p>
            <h2
              id="services-faq-heading"
              className="font-editorial text-3xl sm:text-5xl text-stone-900 dark:text-rose-100 italic font-normal"
            >
              Frequently Asked Questions
            </h2>
            <p className="text-stone-700 dark:text-stone-300 text-base leading-[1.6]">
              Everything you need to know before booking your counselling session.
            </p>
          </div>

          <div className="space-y-4">
            {SERVICE_FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              const btnId = `services-faq-btn-${idx}`;
              const panelId = `services-faq-panel-${idx}`;
              return (
                <div
                  key={faq.q}
                  className="bg-white dark:bg-[#1e111b] border border-[#ecd8d4] dark:border-pink-500/20 rounded-2xl overflow-hidden card-soft-rose transition-all"
                >
                  <button
                    id={btnId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleFaq(idx)}
                    className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 hover:bg-[#faecea]/40 dark:hover:bg-pink-500/10 transition-colors cursor-pointer"
                  >
                    <span className="font-editorial text-lg sm:text-xl text-stone-900 dark:text-rose-100 font-medium">
                      {faq.q}
                    </span>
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
                        ? 'block px-5 sm:px-6 pb-6 pt-3 text-base leading-[1.6] text-stone-700 dark:text-stone-300 border-t border-[#ecd8d4]/60 dark:border-pink-500/10'
                        : 'hidden px-5 sm:px-6 pb-6 pt-3 text-base leading-[1.6] text-stone-700 dark:text-stone-300 border-t border-[#ecd8d4]/60 dark:border-pink-500/10'
                    }
                  >
                    {faq.a}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Bottom Consultation CTA Block */}
        <section
          aria-labelledby="services-cta-heading"
          className="rounded-3xl bg-gradient-to-r from-[#faecea] via-[#fbf2f0] to-[#faecea] dark:from-[#200f1c] dark:via-[#2a1725] dark:to-[#200f1c] border border-[#ecd8d4] dark:border-pink-500/30 p-8 sm:p-14 text-center space-y-6"
        >
          <span className="text-2xl block" aria-hidden="true">🌸</span>
          <h2
            id="services-cta-heading"
            className="font-editorial text-3xl sm:text-4xl italic text-stone-900 dark:text-rose-100 font-normal"
          >
            Not sure where to start?
          </h2>
          <p className="text-base leading-[1.6] text-stone-700 dark:text-stone-200 max-w-xl mx-auto">
            Book a free 15-minute consultation to talk through your goals and find a therapy approach that feels right for you.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6">
            <Link
              to="/book"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-dustyRose hover:bg-dustyRose-hover text-white text-xs font-semibold uppercase tracking-widest shadow-md shadow-dustyRose/25 hover:scale-105 active:scale-95 transition-all"
            >
              <Calendar aria-hidden="true" className="w-4 h-4" />
              <span>Book a free 15-minute consultation</span>
            </Link>
            <Link
              to="/therapists"
              className="inline-flex items-center gap-1.5 text-base font-semibold text-[#8f2940] dark:text-rose-300 hover:underline"
            >
              <span>Meet the therapists</span>
              <ArrowRight aria-hidden="true" className="w-4 h-4" />
            </Link>
          </div>
        </section>
      </div>
    </>
  );
};

export default Services;
