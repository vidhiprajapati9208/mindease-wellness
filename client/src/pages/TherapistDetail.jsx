import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  Globe,
  MapPin,
  ShieldCheck,
  Video,
} from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';
import TherapistAvatar from '../components/TherapistAvatar';

const TherapistDetail = () => {
  const { slug } = useParams();
  const therapist = SITE_CONFIG.team.find((doc) => doc.slug === slug);

  if (!therapist) {
    return (
      <>
        <Helmet>
          <title>Therapist Not Found | MindEase Wellness Sanctuary</title>
          <meta name="robots" content="noindex" />
        </Helmet>
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-20 text-center space-y-6">
          <h1 className="font-editorial text-4xl italic text-stone-900 dark:text-rose-100">
            Therapist profile not found
          </h1>
          <p className="text-base text-stone-700 dark:text-stone-300">
            The clinician profile you requested is unavailable. Browse our directory to find a specialist that fits your needs.
          </p>
          <Link
            to="/therapists"
            className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-dustyRose hover:bg-dustyRose-hover text-white text-xs font-semibold uppercase tracking-widest"
          >
            <ArrowLeft aria-hidden="true" className="w-4 h-4" />
            <span>Back to All Therapists</span>
          </Link>
        </div>
      </>
    );
  }

  const pageUrl = `${SITE_CONFIG.siteUrl}/therapists/${therapist.slug}`;
  const pageTitle = `${therapist.name} | MindEase India`.slice(0, 59);
  const pageDescription = `${therapist.name} (${therapist.qualification}) offers ${therapist.specialization.toLowerCase()} via online and in-person sessions at MindEase.`.slice(0, 158);

  const personAndPhysicianSchema = {
    '@context': 'https://schema.org',
    '@type': ['Person', 'Physician'],
    name: therapist.name,
    jobTitle: therapist.role,
    description: therapist.bio,
    image: therapist.imageUrl,
    url: pageUrl,
    medicalSpecialty: therapist.specialties,
    knowsLanguage: therapist.languages,
    hasCredential: {
      '@type': 'EducationalOccupationalCredential',
      credentialCategory: therapist.qualification,
      recognizedBy: {
        '@type': 'Organization',
        name: therapist.registrationNumber,
      },
    },
    worksFor: {
      '@type': 'MedicalOrganization',
      name: SITE_CONFIG.brandName,
      url: SITE_CONFIG.siteUrl,
      address: {
        '@type': 'PostalAddress',
        streetAddress: SITE_CONFIG.contact.addressLine1,
        addressLocality: SITE_CONFIG.contact.city,
        addressRegion: SITE_CONFIG.contact.region,
        postalCode: SITE_CONFIG.contact.postalCode,
        addressCountry: SITE_CONFIG.contact.country,
      },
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
        name: 'Therapists',
        item: `${SITE_CONFIG.siteUrl}/therapists`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: therapist.name,
        item: pageUrl,
      },
    ],
  };

  return (
    <>
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDescription} />
        <link rel="canonical" href={pageUrl} />
        <meta property="og:type" content="profile" />
        <meta property="og:site_name" content={SITE_CONFIG.brandName} />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={pageDescription} />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={therapist.imageUrl} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={pageTitle} />
        <meta name="twitter:description" content={pageDescription} />
        <meta name="twitter:image" content={therapist.imageUrl} />
        <script type="application/ld+json">{JSON.stringify(personAndPhysicianSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumbSchema)}</script>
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
              <Link to="/therapists" className="font-medium text-[#8f2940] dark:text-rose-300 hover:underline">
                Therapists
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="w-4 h-4 text-stone-500" />
            </li>
            <li aria-current="page" className="font-semibold text-stone-900 dark:text-rose-100">
              {therapist.name}
            </li>
          </ol>
        </nav>

        <article className="bg-white dark:bg-[#1e111b] border border-[#ecd8d4] dark:border-pink-500/20 rounded-3xl p-6 sm:p-10 lg:p-12 card-soft-rose space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            {/* Portrait */}
            <div className="md:col-span-4">
              <div className="aspect-[4/5] rounded-2xl overflow-hidden border-4 border-[#faecea] dark:border-[#381f32] shadow-md">
                <TherapistAvatar
                  src={therapist.imageUrl}
                  name={therapist.name}
                  alt={therapist.alt}
                  width={480}
                  height={600}
                  loading="eager"
                />
              </div>
            </div>

            {/* Profile Header & Credentials */}
            <div className="md:col-span-8 space-y-4">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#8f2940] dark:text-rose-300">
                {therapist.role}
              </p>

              <h1 className="font-editorial text-4xl sm:text-5xl italic font-normal text-stone-900 dark:text-rose-100 leading-tight">
                {therapist.name}
              </h1>

              <p className="text-base font-semibold text-stone-800 dark:text-rose-200">
                {therapist.qualification} • {therapist.experienceYears}+ Years Clinical Experience
              </p>

              <p className="text-sm text-[#5c404d] dark:text-stone-300">
                Registration: {therapist.registrationNumber}
              </p>

              {/* Specialties */}
              <div className="flex flex-wrap gap-2 pt-1">
                {therapist.specialties.map((item) => (
                  <span
                    key={item}
                    className="px-3.5 py-1 rounded-full bg-[#faecea] dark:bg-[#2a1725] border border-[#e3c3bd] dark:border-pink-500/30 text-xs font-semibold text-[#8f2940] dark:text-rose-200"
                  >
                    {item}
                  </span>
                ))}
              </div>

              {/* Practical Session Metadata */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 text-base text-stone-700 dark:text-stone-200">
                <div className="flex items-center gap-2.5">
                  <Video aria-hidden="true" className="w-4 h-4 text-[#8f2940] dark:text-rose-300 shrink-0" />
                  <span>Sessions: {therapist.sessionModes.join(' / ')}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Globe aria-hidden="true" className="w-4 h-4 text-[#8f2940] dark:text-rose-300 shrink-0" />
                  <span>Languages: {therapist.languages.join(', ')}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Clock aria-hidden="true" className="w-4 h-4 text-[#8f2940] dark:text-rose-300 shrink-0" />
                  <span>{therapist.nextAvailable}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <ShieldCheck aria-hidden="true" className="w-4 h-4 text-[#8f2940] dark:text-rose-300 shrink-0" />
                  <span>Fee: {therapist.fee}</span>
                </div>
              </div>

              <div className="pt-4 flex flex-wrap items-center gap-4">
                <Link
                  to={`/book?doctor=${encodeURIComponent(therapist.name)}`}
                  className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-dustyRose hover:bg-dustyRose-hover text-white text-xs font-semibold uppercase tracking-widest shadow-md shadow-dustyRose/25 transition-all"
                >
                  <Calendar aria-hidden="true" className="w-4 h-4" />
                  <span>Book with {therapist.firstName}</span>
                </Link>
                <Link
                  to="/therapists"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#8f2940] dark:text-rose-300 hover:underline"
                >
                  <ArrowLeft aria-hidden="true" className="w-4 h-4" />
                  <span>View all therapists</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Full Bio */}
          <section aria-labelledby="bio-heading" className="pt-6 border-t border-[#ecd8d4] dark:border-[#3e2237] space-y-3">
            <h2 id="bio-heading" className="font-editorial text-2xl sm:text-3xl italic text-stone-900 dark:text-rose-100">
              Clinical Background &amp; Care Philosophy
            </h2>
            <p className="text-base leading-[1.6] text-stone-700 dark:text-stone-300">
              {therapist.bio}
            </p>
          </section>

          {/* Session Formats */}
          <section aria-labelledby="formats-heading" className="pt-6 border-t border-[#ecd8d4] dark:border-[#3e2237] space-y-3">
            <h2 id="formats-heading" className="font-editorial text-2xl italic text-stone-900 dark:text-rose-100">
              How Sessions Work
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-base leading-[1.6] text-stone-700 dark:text-stone-300">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 aria-hidden="true" className="w-5 h-5 text-[#8f2940] dark:text-rose-300 shrink-0 mt-0.5" />
                <span>Private online video consultations across India with flexible scheduling.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin aria-hidden="true" className="w-5 h-5 text-[#8f2940] dark:text-rose-300 shrink-0 mt-0.5" />
                <span>In-person sanctuary sessions ({SITE_CONFIG.contact.addressLine2}).</span>
              </li>
            </ul>
          </section>
        </article>
      </div>
    </>
  );
};

export default TherapistDetail;
