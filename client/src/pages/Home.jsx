import React, { useState, useEffect, lazy, Suspense } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Phone,
} from 'lucide-react';
import TherapistAvatar from '../components/TherapistAvatar';
import api from '../services/api';

const BreathingSanctuary = lazy(() => import('../components/BreathingSanctuary'));

const SITE_URL = 'https://mindease-wellness.vercel.app';
const HERO_IMAGE =
  'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?auto=format&fit=crop&fm=webp&w=1400&q=75';

const getFirstName = (fullName = '') => {
  const withoutTitle = fullName.replace(/^Dr\.\s+/i, '').trim();
  const firstWord = withoutTitle.split(/\s+/)[0] || fullName;
  return firstWord.replace(/,+$/, '');
};

const OFFERING_CARDS = [
  {
    title: 'Anxiety & Emotional Grounding',
    description:
      'Quiet chronic overthinking, soothe panic triggers, and retrain your nervous system using Cognitive Behavioral Therapy (CBT) and somatic breathwork.',
    href: '/services/anxiety-therapy',
    ariaLabel: 'Learn more about Anxiety and Emotional Grounding Therapy',
    img: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&fm=webp&w=640&q=75',
    alt: 'Mindful morning meditation for anxiety grounding therapy',
  },
  {
    title: 'Depression & Hope Reconnection',
    description:
      'Gentle, zero-judgment spaces to process sorrow, dissolve isolation, and safely awaken your vital inner energy and purpose.',
    href: '/services/depression-counselling',
    ariaLabel: 'Learn more about Depression Counselling and Hope Reconnection',
    img: 'https://images.unsplash.com/photo-1573497620053-ea5300f94f21?auto=format&fit=crop&fm=webp&w=640&q=75',
    alt: 'Compassionate therapist listening during depression counselling',
  },
  {
    title: 'Couples & Relational Healing',
    description:
      'Heal attachment strains, resolve unspoken resentment, and foster deeper mutual understanding in your partnership.',
    href: '/services/couples-counselling',
    ariaLabel: 'Learn more about Couples and Relational Counselling',
    img: 'https://images.unsplash.com/photo-1544717302-de2939b7ef71?auto=format&fit=crop&fm=webp&w=640&q=75',
    alt: 'Couple communicating warmly during relationship counselling',
  },
];

const Home = () => {
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [openFaq, setOpenFaq] = useState(null);

  useEffect(() => {
    api
      .get('/therapists')
      .then((res) => {
        if (Array.isArray(res.data)) {
          setDoctors(res.data.slice(0, 3));
        }
      })
      .catch(() => setDoctors([]));
  }, []);
  {
    q: 'How does online therapy on MindEase work?',
    a: 'After selecting your preferred clinical specialist, you choose an online video slot. You receive an encrypted HIPAA-compliant meeting link with zero software installation required. Simply open it on your phone or computer.',
  },
  {
    q: 'Can I visit in person at your physical wellness center?',
    a: 'Yes! When booking, simply select "In-Person Session". Our tranquil clinic is located at 123 Sanctuary Way, featuring soundproof consultation suites, calming tea lounges, and private check-ins.',
  },
  {
    q: 'How are MindEase therapists vetted and certified?',
    a: 'Every practitioner on MindEase holds state licensure (PhD, PsyD, LCSW, LMFT), verified background credentials, and a minimum of 7+ years of active clinical practice.',
  },
  {
    q: 'What if I need immediate crisis support right now?',
    a: 'If you or someone you know is in immediate emotional distress, please call Tele-MANAS (24/7 National Mental Health Helpline, India) at 14416 or 1800-891-4416. Our interactive Sanctuary Guide is also available 24/7 for grounding exercises.',
  },
  {
    q: 'Is my consultation completely confidential?',
    a: 'Yes, 100%. All personal information, booking details, and consultation records are protected by strict medical-grade 256-bit SSL encryption and strict HIPAA compliance protocols.',
  },
];

const medicalBusinessSchema = {
  '@context': 'https://schema.org',
  '@type': 'MedicalBusiness',
  name: 'MindEase Wellness Sanctuary',
  description:
    'Online therapy and in-person mental wellness clinic offering anxiety therapy, depression counselling, trauma recovery, and couples therapy with licensed psychologists.',
  url: SITE_URL,
  image: HERO_IMAGE,
  telephone: '+1-800-123-3273',
  email: 'sanctuary@mindease.com',
  priceRange: '$$',
  medicalSpecialty: ['Psychiatric', 'Psychology', 'MentalHealth'],
  address: {
    '@type': 'PostalAddress',
    streetAddress: '123 Sanctuary Way, Wellness Gardens, Suite 400',
    addressLocality: 'New York',
    addressRegion: 'NY',
    postalCode: '10001',
    addressCountry: 'US',
  },
  openingHoursSpecification: [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      opens: '08:00',
      closes: '20:00',
    },
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Saturday', 'Sunday'],
      opens: '09:00',
      closes: '16:00',
    },
  ],
};

const faqPageSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQS.map((item) => ({
    '@type': 'Question',
    name: item.q,
    acceptedAnswer: {
      '@type': 'Answer',
      text: item.a,
    },
  })),
};

const BreathingFallback = (
  <div className="rounded-3xl bg-white dark:bg-[#1e111b] border border-[#f0dbd7] dark:border-[#3e2237] p-8 sm:p-12 text-center card-soft-rose space-y-4">
    <p className="text-xs font-semibold tracking-widest text-[#8f2940] dark:text-rose-300 uppercase">
      Interactive Sanctuary Ritual
    </p>
    <h2 id="breathing-heading" className="font-editorial text-3xl sm:text-4xl text-stone-900 dark:text-rose-100 font-normal italic">
      Take a 60-Second Guided Breath
    </h2>
    <p className="text-base text-stone-700 dark:text-stone-300 max-w-lg mx-auto leading-relaxed">
      Allow yourself this brief pause to restore autonomic nervous system calm.
    </p>
  </div>
);

const Home = () => {
  const [openFaq, setOpenFaq] = useState(0);
  const [isClient, setIsClient] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    setIsClient(true);
  }, []);

  return (
    <>
      <Helmet>
        <title>Online Therapy &amp; Mental Wellness Support | MindEase Wellness Sanctuary</title>
        <meta
          name="description"
          content="Book confidential online therapy or in-person counselling with licensed psychologists at MindEase Wellness Sanctuary. Specialized support for anxiety, depression, trauma, and couples."
        />
        <link rel="canonical" href={`${SITE_URL}/`} />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="MindEase Wellness Sanctuary" />
        <meta
          property="og:title"
          content="Online Therapy & Mental Wellness Support | MindEase Wellness Sanctuary"
        />
        <meta
          property="og:description"
          content="Connect with licensed therapists for anxiety therapy, depression counselling, and couples therapy—online or in person."
        />
        <meta property="og:url" content={`${SITE_URL}/`} />
        <meta property="og:image" content={HERO_IMAGE} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta
          name="twitter:title"
          content="Online Therapy & Mental Wellness Support | MindEase Wellness Sanctuary"
        />
        <meta
          name="twitter:description"
          content="Compassionate, evidence-based online therapy and mental wellness support with licensed clinicians."
        />
        <meta name="twitter:image" content={HERO_IMAGE} />
        <link rel="preload" as="image" href={HERO_IMAGE} fetchpriority="high" />
        <script type="application/ld+json">{JSON.stringify(medicalBusinessSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(faqPageSchema)}</script>
      </Helmet>

      <div className="space-y-24 sm:space-y-32 pb-24 overflow-hidden">
        {/* =========================================================================
            SECTION 1: HERO BANNER
           ========================================================================= */}
        <section
          aria-labelledby="hero-heading"
          className="relative min-h-[75vh] sm:min-h-[82vh] flex items-center justify-center overflow-hidden bg-[#241019]"
        >
          <div className="absolute inset-0 z-0">
            <img
              src={HERO_IMAGE}
              alt="Soft pink rose petals representing calm healing at MindEase Wellness Sanctuary"
              width={1400}
              height={900}
              loading="eager"
              decoding="sync"
              fetchpriority="high"
              className="w-full h-full object-cover object-center filter brightness-[0.78] contrast-[1.05]"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#1f0b15]/80 via-[#381425]/65 to-[#fdf9f7] dark:to-[#140b12]" />
          </div>

          <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-5 pt-8 pb-16">
            <p className="inline-block px-4 py-1.5 rounded-full bg-[#1f0b15]/60 backdrop-blur-sm border border-rose-200/30 text-xs sm:text-sm font-semibold tracking-[0.22em] text-rose-100 uppercase">
              MindEase Wellness Sanctuary
            </p>

            <h1
              id="hero-heading"
              className="hero-title font-editorial text-4xl sm:text-6xl lg:text-7xl font-normal text-white tracking-wide leading-[1.1] drop-shadow-[0_2px_12px_rgba(20,8,14,0.85)]"
            >
              Online Therapy &amp; Mental Wellness Support
            </h1>

            <p className="font-editorial italic text-xl sm:text-2xl text-rose-50 max-w-2xl mx-auto leading-relaxed drop-shadow-[0_1px_8px_rgba(20,8,14,0.85)]">
              A nurturing sanctuary for emotional transformation, inner remembrance, and gentle peace, guided by compassionate clinical wisdom.
            </p>

            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/book"
                className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-dustyRose hover:bg-dustyRose-hover text-white text-xs sm:text-sm font-semibold uppercase tracking-widest shadow-lg shadow-[#1f0b15]/40 hover:scale-105 active:scale-95 transition-all duration-300"
              >
                Book a Consultation
              </Link>
              <Link
                to="/therapists"
                className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-white hover:bg-rose-50 text-stone-900 text-xs sm:text-sm font-semibold uppercase tracking-widest shadow-md hover:scale-105 active:scale-95 transition-all duration-300"
              >
                Meet Our Guides
              </Link>
            </div>
          </div>
        </section>

        {/* =========================================================================
            SECTION 2: FLOATING EDITORIAL COLLAGE
           ========================================================================= */}
        <section aria-labelledby="intro-heading" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left Floating Images */}
            <div className="lg:col-span-3 hidden lg:flex flex-col gap-6">
              <div className="w-48 h-60 rounded-3xl overflow-hidden collage-image border-4 border-white dark:border-[#2a1725] ml-auto">
                <img
                  src="https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&fm=webp&w=400&q=75"
                  alt="Mindfulness meditation in morning light"
                  width={384}
                  height={480}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="w-56 h-64 rounded-3xl overflow-hidden collage-image border-4 border-white dark:border-[#2a1725] mr-auto -mt-6">
                <img
                  src="https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&fm=webp&w=450&q=75"
                  alt="Therapeutic journaling and calm reflection"
                  width={448}
                  height={512}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Center Editorial Text */}
            <div className="lg:col-span-6 text-center space-y-6 px-2 sm:px-6">
              <div className="flex justify-center" aria-hidden="true">
                <span className="text-3xl">🌸</span>
              </div>

              <h2
                id="intro-heading"
                className="font-editorial text-4xl sm:text-5xl lg:text-6xl text-stone-900 dark:text-rose-100 font-normal italic tracking-tight leading-[1.15]"
              >
                Reconnect with the <br />
                beauty of living..
              </h2>

              <p className="text-xs sm:text-sm font-semibold tracking-[0.18em] text-[#8f2940] dark:text-rose-300 uppercase">
                Find your soul&apos;s purpose &amp; unlock a life of calm &amp; freedom
              </p>

              <div className="space-y-4 text-base text-stone-700 dark:text-stone-300 font-normal leading-relaxed max-w-xl mx-auto">
                <p>
                  Here, you are invited to pause, breathe, and remember who you truly are beneath life&apos;s layers of stress, hurry, and expectation.
                </p>
                <p>
                  Whether you&apos;re beginning a new chapter, healing old wounds, or seeking deeper alignment, this is a sanctuary for exploring the inner wisdom of your mind and reconnecting with the joy and purpose that has always been yours.
                </p>
              </div>

              <div className="pt-2">
                <Link
                  to="/services"
                  className="inline-block px-8 py-3.5 rounded-full bg-dustyRose hover:bg-dustyRose-hover text-white text-xs font-semibold uppercase tracking-widest shadow-md shadow-dustyRose/25 hover:scale-105 active:scale-95 transition-all duration-300"
                >
                  How We Can Help
                </Link>
              </div>
            </div>

            {/* Right Floating Image */}
            <div className="lg:col-span-3 hidden lg:flex justify-start">
              <div className="w-60 h-80 rounded-3xl overflow-hidden collage-image border-4 border-white dark:border-[#2a1725]">
                <img
                  src="https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&fm=webp&w=480&q=75"
                  alt="Woman breathing peacefully in calm sanctuary"
                  width={480}
                  height={640}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            SECTION 3: FLOWING MARQUEE RIBBON
           ========================================================================= */}
        <section
          aria-label="Mindfulness affirmations"
          className="py-4 border-y border-[#ecd8d4] dark:border-[#3e2237] bg-[#fbf3f1] dark:bg-[#20101c] overflow-hidden"
        >
          <div className="animate-marquee font-editorial italic text-base text-[#8a283d] dark:text-rose-200 tracking-[0.22em] uppercase font-semibold">
            <span className="mx-6">Heal</span>
            <span className="mx-3" aria-hidden="true">•</span>
            <span className="mx-6">Believe</span>
            <span className="mx-3" aria-hidden="true">•</span>
            <span className="mx-6">Discover the beauty and power within</span>
            <span className="mx-3" aria-hidden="true">•</span>
            <span className="mx-6">Breathe</span>
            <span className="mx-3" aria-hidden="true">•</span>
            <span className="mx-6">Restore</span>
            <span className="mx-3" aria-hidden="true">•</span>
            <span className="mx-6">Reclaim Your Peace</span>
            <span className="mx-3" aria-hidden="true">•</span>
            <span aria-hidden="true" className="inline-flex">
              <span className="mx-6">Heal</span>
              <span className="mx-3">•</span>
              <span className="mx-6">Believe</span>
              <span className="mx-3">•</span>
              <span className="mx-6">Discover the beauty and power within</span>
              <span className="mx-3">•</span>
              <span className="mx-6">Breathe</span>
              <span className="mx-3">•</span>
              <span className="mx-6">Restore</span>
              <span className="mx-3">•</span>
            </span>
          </div>
        </section>

        {/* =========================================================================
            SECTION 4: LAZY-LOADED INTERACTIVE BREATHING & SOUNDSCAPE
           ========================================================================= */}
        <section aria-labelledby="breathing-heading" className="max-w-4xl mx-auto px-4 sm:px-6">
          {isClient ? (
            <Suspense fallback={BreathingFallback}>
              <BreathingSanctuary />
            </Suspense>
          ) : (
            BreathingFallback
          )}
        </section>

        {/* =========================================================================
            SECTION 5: HOLISTIC OFFERINGS (Real <a href> links to dedicated pages)
           ========================================================================= */}
        <section aria-labelledby="offerings-heading" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center space-y-3 max-w-2xl mx-auto">
            <p className="text-xs font-semibold tracking-widest text-[#8f2940] dark:text-rose-300 uppercase">
              Holistic Offerings
            </p>
            <h2
              id="offerings-heading"
              className="font-editorial text-4xl sm:text-5xl text-stone-900 dark:text-rose-100 font-normal italic"
            >
              Welcome to the Path of Healing
            </h2>
            <p className="text-base text-stone-700 dark:text-stone-300">
              Evidence-based therapeutic modalities blended with deep human compassion.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {OFFERING_CARDS.map((card) => (
              <article
                key={card.href}
                className="bg-white dark:bg-[#1e111b] rounded-3xl overflow-hidden card-soft-rose border border-[#f0dbd7] dark:border-[#3e2237] card-hover-lift flex flex-col justify-between"
              >
                <div>
                  <div className="h-64 overflow-hidden">
                    <img
                      src={card.img}
                      alt={card.alt}
                      width={640}
                      height={420}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                    />
                  </div>
                  <div className="p-7 space-y-3 text-center">
                    <h3 className="font-editorial text-2xl text-stone-900 dark:text-rose-100 font-normal italic">
                      {card.title}
                    </h3>
                    <p className="text-base text-stone-700 dark:text-stone-300 leading-relaxed">
                      {card.description}
                    </p>
                  </div>
                </div>
                <div className="p-7 pt-0 text-center">
                  <a
                    href={card.href}
                    aria-label={card.ariaLabel}
                    onClick={(e) => {
                      if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                        e.preventDefault();
                        navigate(card.href);
                      }
                    }}
                    className="inline-block px-6 py-2.5 rounded-full border border-[#8f2940] dark:border-rose-300 text-[#8f2940] dark:text-rose-200 hover:bg-dustyRose hover:border-dustyRose hover:text-white text-xs font-semibold uppercase tracking-wider transition-all"
                  >
                    Learn More
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* =========================================================================
            SECTION 6: CERTIFIED CLINICAL FACULTY (Meet Your Guides)
           ========================================================================= */}
        <section aria-labelledby="guides-heading" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 border-b border-[#eedcd8] dark:border-[#3e2237] pb-4">
            <div className="space-y-1">
              <p className="text-xs font-semibold tracking-widest text-[#8f2940] dark:text-rose-300 uppercase">
                Certified Faculty
              </p>
              <h2
                id="guides-heading"
                className="font-editorial text-3xl sm:text-4xl text-stone-900 dark:text-rose-100 font-normal italic"
              >
                Meet Your Healing Guides
              </h2>
            </div>
            <Link
              to="/therapists"
              className="text-xs font-semibold tracking-widest text-[#8f2940] dark:text-rose-300 hover:underline uppercase flex items-center gap-1"
            >
              <span>View All Doctors</span>
              <ArrowRight aria-hidden="true" className="w-3.5 h-3.5" />
            </Link>
          </div>

          {doctors.length === 0 ? (
            <div className="bg-white dark:bg-[#1e111b] rounded-3xl p-8 border border-[#f0dbd7] dark:border-[#3e2237] text-center text-sm text-stone-600 dark:text-stone-300">
              Our approved clinical team directory is updated live from MindEase practitioners.{' '}
              <Link to="/therapists" className="font-semibold text-[#8f2940] dark:text-rose-300 underline">
                Browse Therapists Directory
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {doctors.map((doc) => {
                const firstName = getFirstName(doc.name);
                return (
                  <article
                    key={doc._id || doc.slug || doc.name}
                    className="bg-white dark:bg-[#1e111b] rounded-3xl overflow-hidden card-soft-rose border border-[#f0dbd7] dark:border-[#3e2237] p-6 text-center space-y-4 card-hover-lift"
                  >
                    <div className="w-32 h-32 rounded-full overflow-hidden mx-auto border-4 border-[#faecea] dark:border-[#381f32] shadow-md">
                      <TherapistAvatar
                        src={doc.imageUrl}
                        name={doc.name}
                        alt={`${doc.name}, ${doc.roleTitle || 'therapist'}`}
                        width={256}
                        height={256}
                      />
                    </div>
                    <div>
                      <h3 className="font-editorial text-2xl font-normal italic text-stone-900 dark:text-rose-100">
                        {doc.name}
                      </h3>
                      <p className="text-xs text-[#8f2940] dark:text-rose-300 font-semibold tracking-wide uppercase mt-1">
                        {doc.qualification || doc.roleTitle}
                      </p>
                      <p className="text-sm text-stone-700 dark:text-stone-300 mt-1.5">
                        {doc.specialization} • {doc.experience}+ Years Exp
                      </p>
                    </div>
                    <div className="pt-2">
                      <Link
                        to={`/book?therapistId=${encodeURIComponent(doc._id || '')}&doctor=${encodeURIComponent(doc.name)}`}
                        className="inline-block w-full py-2.5 rounded-full bg-[#faecea] dark:bg-[#2a1725] hover:bg-dustyRose hover:text-white text-[#8f2940] dark:text-rose-200 border border-[#e3c3bd] dark:border-pink-500/30 text-xs font-semibold uppercase tracking-wider transition-all"
                      >
                        Book with {firstName}
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* =========================================================================
            SECTION 7: CLIENT REFLECTIONS & TESTIMONIALS
           ========================================================================= */}
        <section aria-labelledby="testimonials-heading" className="max-w-5xl mx-auto px-4 sm:px-6 text-center space-y-12">
          <div className="space-y-2">
            <p className="text-xs font-semibold tracking-widest text-[#8f2940] dark:text-rose-300 uppercase">
              Client Reflections
            </p>
            <h2
              id="testimonials-heading"
              className="font-editorial text-3xl sm:text-5xl text-stone-900 dark:text-rose-100 font-normal italic"
            >
              Voices of Awakening &amp; Peace
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
            {[
              {
                quote:
                  'MindEase gave me my breath back when the world felt too heavy. Dr. Chen is an extraordinary beacon of kindness.',
                author: 'Sarah M.',
                role: 'MindEase Patient',
              },
              {
                quote:
                  'Our marriage felt disconnected for years. Two months into couples counselling, we found each other again.',
                author: 'James & Lisa D.',
                role: 'Couples Counselling',
              },
              {
                quote:
                  'The grounding exercises and somatic sessions completely transformed how I handle daily corporate burnout.',
                author: 'Priya K.',
                role: 'Executive Wellness',
              },
            ].map((item) => (
              <article
                key={item.author}
                className="bg-white dark:bg-[#1e111b] rounded-3xl p-8 border border-[#f0dbd7] dark:border-[#3e2237] card-soft-rose space-y-4 flex flex-col justify-between"
              >
                <div className="text-amber-600 dark:text-amber-400 flex justify-center text-sm" aria-label="5 out of 5 stars">
                  ★★★★★
                </div>
                <blockquote className="font-editorial italic text-lg text-stone-800 dark:text-rose-50 leading-relaxed">
                  &ldquo;{item.quote}&rdquo;
                </blockquote>
                <div className="pt-3 border-t border-[#f6e7e4] dark:border-[#3e2237]">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-stone-900 dark:text-rose-100">
                    {item.author}
                  </h3>
                  <p className="text-xs text-[#8f2940] dark:text-rose-300 font-medium mt-0.5">
                    {item.role}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* =========================================================================
            SECTION 8: INTERACTIVE ACCORDION FAQ
           ========================================================================= */}
        <section aria-labelledby="faq-heading" className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="text-center space-y-2">
            <p className="text-xs font-semibold tracking-widest text-[#8f2940] dark:text-rose-300 uppercase">
              Clarity &amp; Guidance
            </p>
            <h2
              id="faq-heading"
              className="font-editorial text-3xl sm:text-4xl text-stone-900 dark:text-rose-100 font-normal italic"
            >
              Common Inquiries
            </h2>
          </div>

          <div className="space-y-3">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              const panelId = `faq-panel-${idx}`;
              const btnId = `faq-btn-${idx}`;
              return (
                <div
                  key={faq.q}
                  className="bg-white dark:bg-[#1e111b] rounded-2xl border border-[#f0dbd7] dark:border-[#3e2237] overflow-hidden shadow-sm"
                >
                  <button
                    id={btnId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full p-5 text-left flex items-center justify-between gap-4 font-editorial italic text-lg text-stone-900 dark:text-rose-100 hover:text-[#8f2940] dark:hover:text-rose-300 transition-colors cursor-pointer"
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
                      className="px-5 pb-5 text-base text-stone-700 dark:text-stone-300 leading-relaxed border-t border-[#faecea] dark:border-[#3e2237] pt-3"
                    >
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* =========================================================================
            SECTION 9: CLOSING INVITATION & CRISIS 988 RIBBON
           ========================================================================= */}
        <section aria-labelledby="closing-cta-heading" className="max-w-5xl mx-auto px-4 sm:px-6 text-center">
          <div className="rounded-3xl bg-gradient-to-b from-[#fbf2f0] to-[#faecea] dark:from-[#1e111b] dark:to-[#261422] border border-[#eed4cf] dark:border-[#3e2237] p-10 sm:p-14 space-y-6 card-soft-rose">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white dark:bg-[#140b12] text-stone-900 dark:text-rose-100 text-xs font-semibold shadow-sm border border-[#e3c3bd] dark:border-[#3e2237]">
              <Phone aria-hidden="true" className="w-3.5 h-3.5 text-[#8f2940] dark:text-rose-300 animate-pulse" />
              <span>24/7 Tele-MANAS Mental Health Helpline (India): 14416</span>
            </div>

            <h2
              id="closing-cta-heading"
              className="font-editorial text-4xl sm:text-6xl text-stone-900 dark:text-rose-100 font-normal italic"
            >
              Begin Your Gentle Awakening
            </h2>

            <p className="text-base text-stone-700 dark:text-stone-300 max-w-lg mx-auto leading-relaxed">
              Take that quiet, brave step today. Schedule a private consultation with our licensed psychologists and allow healing to bloom.
            </p>

            <div className="pt-2">
              <Link
                to="/book"
                className="inline-block px-10 py-4 rounded-full bg-dustyRose hover:bg-dustyRose-hover text-white text-xs font-semibold uppercase tracking-widest shadow-lg shadow-dustyRose/30 hover:scale-105 active:scale-95 transition-all duration-300"
              >
                Book a Session
              </Link>
            </div>
          </div>
        </section>
      </div>
    </>
  );
};

export default Home;
