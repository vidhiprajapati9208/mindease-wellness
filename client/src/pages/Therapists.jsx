import React, { useState, useEffect } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import api from '../services/api';
import {
  Search,
  Calendar,
  Award,
  CheckCircle2,
  ChevronRight,
  ArrowRight,
  Globe,
  Video,
  Clock,
} from 'lucide-react';
import TherapistAvatar from '../components/TherapistAvatar';
import TherapistsItemListSchema from '../components/TherapistsItemListSchema';
import { SITE_CONFIG } from '../config/siteConfig';

const FILTER_OPTIONS = [
  { label: 'All', slug: 'all' },
  { label: 'Anxiety', slug: 'anxiety' },
  { label: 'Couples', slug: 'couples' },
  { label: 'Trauma', slug: 'trauma' },
  { label: 'Psychologist', slug: 'psychologist' },
];

const getFirstName = (fullName = '') => {
  const withoutTitle = fullName.replace(/^Dr\.\s+/i, '').trim();
  const firstWord = withoutTitle.split(/\s+/)[0] || fullName;
  return firstWord.replace(/,+$/, '');
};

const toSlug = (name = '') =>
  name
    .replace(/,\s*(PhD|PsyD|LCSW|LMFT|MD).*$/i, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const enrichDoctor = (doc) => {
  return {
    ...doc,
    slug: doc.slug || toSlug(doc.name),
    firstName: doc.firstName || getFirstName(doc.name),
    qualification: doc.qualification || 'Qualified Mental Health Clinician',
    role: doc.roleTitle || doc.role || 'Clinical Therapist',
    experienceYears: doc.experienceYears || doc.experience || 1,
    languages: Array.isArray(doc.languages) && doc.languages.length ? doc.languages : ['English'],
    sessionModes: Array.isArray(doc.sessionModes) && doc.sessionModes.length ? doc.sessionModes : ['Online', 'In-Person'],
    nextAvailable:
      Array.isArray(doc.availableDays) && doc.availableDays.length
        ? `Available: ${doc.availableDays.join(', ')}`
        : 'Check booking calendar',
    summary:
      doc.summary ||
      (doc.bio ? `${doc.bio.slice(0, 120).trim()}...` : `${doc.specialization} practitioner.`),
    alt: doc.alt || `${doc.name}, ${(doc.roleTitle || 'therapist').toLowerCase()}`,
  };
};

const PAGE_URL = `${SITE_CONFIG.siteUrl}/therapists`;
const PAGE_TITLE = 'Online Therapists & Psychologists | MindEase India';
const PAGE_DESCRIPTION =
  'Browse qualified online therapists and psychologists at MindEase. Filter by anxiety, couples, or trauma care and book confidential sessions.';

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
      item: PAGE_URL,
    },
  ],
};

const Therapists = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const specialtyParam = (searchParams.get('specialty') || 'all').toLowerCase();

  const [therapists, setTherapists] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');

  const loadTherapists = async () => {
    setLoading(true);
    setFetchError('');
    try {
      const res = await api.get('/therapists');
      if (Array.isArray(res.data)) {
        setTherapists(res.data.map(enrichDoctor));
      } else {
        setTherapists([]);
      }
    } catch (err) {
      setTherapists([]);
      setFetchError(
        err.response?.data?.message || 'Unable to load therapists right now. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTherapists();
  }, []);

  const handleSpecialtySelect = (slug) => {
    if (slug === 'all') {
      searchParams.delete('specialty');
      setSearchParams(searchParams);
    } else {
      setSearchParams({ specialty: slug });
    }
  };

  const resetFilters = () => {
    setSearch('');
    searchParams.delete('specialty');
    setSearchParams(searchParams);
  };

  const trimmedSearch = search.trim().toLowerCase();
  const filteredTherapists = therapists.filter((t) => {
    const searchable = [
      t.name,
      t.qualification,
      t.role,
      t.specialization,
      t.summary,
      t.bio,
      ...(t.specialties || []),
    ]
      .join(' ')
      .toLowerCase();

    const matchesSearch = !trimmedSearch || searchable.includes(trimmedSearch);
    const matchesSpec =
      specialtyParam === 'all' || searchable.includes(specialtyParam);

    return matchesSearch && matchesSpec;
  });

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
        <meta property="og:image" content={therapists[0]?.imageUrl || SITE_CONFIG.logoUrl} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={PAGE_TITLE} />
        <meta name="twitter:description" content={PAGE_DESCRIPTION} />
        <meta name="twitter:image" content={therapists[0]?.imageUrl || SITE_CONFIG.logoUrl} />
        <script type="application/ld+json">{JSON.stringify(breadcrumbSchema)}</script>
      </Helmet>
      <TherapistsItemListSchema therapists={therapists} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 pb-28 md:pb-16 space-y-12 overflow-x-hidden">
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
              Therapists
            </li>
          </ol>
        </nav>

        {/* Editorial Header */}
        <section aria-labelledby="therapists-heading" className="text-center max-w-3xl mx-auto space-y-5 mt-4">
          <div className="inline-block px-4 py-1.5 rounded-full bg-[#faecea] dark:bg-[#2a1725] text-[#8f2940] dark:text-rose-200 text-xs font-semibold uppercase tracking-[0.2em] border border-[#e3c3bd] dark:border-pink-500/30">
            Certified Guides &amp; Faculty
          </div>

          <h1
            id="therapists-heading"
            className="font-editorial text-4xl sm:text-5xl lg:text-6xl italic font-normal text-stone-900 dark:text-rose-100 tracking-tight leading-[1.15]"
          >
            Online Therapists &amp; Psychologists in India
          </h1>

          <p className="font-editorial italic text-2xl sm:text-3xl text-[#8f2940] dark:text-rose-200 leading-snug">
            Meet our Healing Guides
          </p>

          <p className="text-stone-700 dark:text-stone-200 text-base leading-[1.6] max-w-2xl mx-auto font-normal">
            Finding the right clinician starts with matching your current needs, preferred language, and session style—online video or in-person. Filter our clinicians below by specialty to find care for{' '}
            <Link to="/services/anxiety-therapy" className="font-semibold text-[#8f2940] dark:text-rose-300 underline hover:opacity-80">
              anxiety therapy
            </Link>
            ,{' '}
            <Link to="/services/couples-counselling" className="font-semibold text-[#8f2940] dark:text-rose-300 underline hover:opacity-80">
              couples counselling
            </Link>
            , or{' '}
            <Link to="/services/trauma-grief-recovery" className="font-semibold text-[#8f2940] dark:text-rose-300 underline hover:opacity-80">
              trauma recovery
            </Link>
            .
          </p>
        </section>

        {/* E-E-A-T Credentials Strip */}
        <section
          aria-label="Therapist verification standards"
          className="rounded-2xl bg-[#fbf2f0] dark:bg-[#1e111b] border border-[#e3c3bd] dark:border-[#3e2237] px-5 py-4 text-center"
        >
          <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-base font-semibold text-stone-900 dark:text-rose-100">
            {['Verified qualifications', 'Confidential sessions', 'Secure platform'].map((item) => (
              <li key={item} className="inline-flex items-center gap-2">
                <CheckCircle2 aria-hidden="true" className="w-4 h-4 text-[#8f2940] dark:text-rose-300 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Filter and Search Bar */}
        <section aria-label="Filter and search therapists">
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-white dark:bg-[#1e111b] border border-[#ecd8d4] dark:border-pink-500/20 p-4 rounded-3xl card-soft-rose">
            <div className="relative w-full md:w-96">
              <label htmlFor="therapist-search" className="sr-only">
                Search therapists by name, qualification, or specialty
              </label>
              <Search aria-hidden="true" className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-600 dark:text-stone-300" />
              <input
                id="therapist-search"
                type="search"
                aria-label="Search therapists by name or specialty"
                placeholder="Search by therapist name or specialty..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-11 pr-4 py-2.5 bg-[#fdf9f7] dark:bg-[#261322] border border-[#e3c3bd] dark:border-pink-500/30 rounded-full text-sm text-stone-900 dark:text-stone-100 placeholder-stone-500 focus:outline-none focus:border-dustyRose transition-colors"
              />
            </div>

            <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 scrollbar-none" role="group" aria-label="Filter by specialty">
              {FILTER_OPTIONS.map((filter) => {
                const isSelected = specialtyParam === filter.slug;
                const itemListSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'MindEase Online Therapists & Psychologists',
    itemListElement: therapists.map((doc, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      item: {
        '@type': 'Person',
        name: doc.name,
        jobTitle: doc.role,
        image: doc.imageUrl,
        url: `${SITE_CONFIG.siteUrl}/therapists/${doc.slug}`,
      },
    })),
  };

  return (
                  <button
                    key={filter.slug}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleSpecialtySelect(filter.slug)}
                    className={`px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider whitespace-nowrap transition-all duration-200 cursor-pointer ${
                      isSelected
                        ? 'bg-dustyRose text-white shadow-sm shadow-dustyRose/30'
                        : 'bg-[#faecea] dark:bg-[#2a1725] text-[#8f2940] dark:text-rose-200 border border-[#e3c3bd] dark:border-pink-500/30 hover:bg-[#f5d5d1]'
                    }`}
                  >
                    {filter.label}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Therapist Card Grid */}
        <section aria-labelledby="directory-grid-heading" className="space-y-6">
          <h2 id="directory-grid-heading" className="font-editorial text-2xl sm:text-3xl italic text-stone-900 dark:text-rose-100 font-normal">
            Available Clinicians
          </h2>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8" aria-busy="true" aria-label="Loading therapists">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="bg-white dark:bg-[#1e111b] border border-[#ecd8d4] dark:border-pink-500/20 rounded-3xl overflow-hidden card-soft-rose animate-pulse"
                >
                  <div className="h-72 bg-[#faecea] dark:bg-[#2a1725]" />
                  <div className="p-7 space-y-4">
                    <div className="h-6 bg-[#faecea] dark:bg-[#2a1725] rounded w-3/4" />
                    <div className="h-4 bg-[#faecea] dark:bg-[#2a1725] rounded w-1/2" />
                    <div className="h-4 bg-[#faecea] dark:bg-[#2a1725] rounded w-full" />
                    <div className="h-4 bg-[#faecea] dark:bg-[#2a1725] rounded w-5/6" />
                    <div className="h-11 bg-[#faecea] dark:bg-[#2a1725] rounded-full w-full mt-4" />
                  </div>
                </div>
              ))}
            </div>
          ) : fetchError ? (
            <div className="bg-white dark:bg-[#1e111b] border border-rose-300 dark:border-rose-800 rounded-3xl p-10 text-center space-y-4 card-soft-rose">
              <p className="text-base text-rose-800 dark:text-rose-200 font-medium">
                {fetchError}
              </p>
              <button
                type="button"
                onClick={loadTherapists}
                className="px-6 py-2.5 rounded-full bg-dustyRose hover:bg-dustyRose-hover text-white text-xs font-semibold uppercase tracking-widest cursor-pointer"
              >
                Retry
              </button>
            </div>
          ) : therapists.length === 0 ? (
            <div className="bg-white dark:bg-[#1e111b] border border-[#ecd8d4] dark:border-pink-500/20 rounded-3xl p-10 text-center space-y-4 card-soft-rose">
              <p className="text-base text-stone-800 dark:text-stone-200 font-medium">
                No approved therapists are listed right now. Please check back shortly or{' '}
                <Link to="/contact" className="text-[#8f2940] dark:text-rose-300 font-semibold underline">
                  contact us
                </Link>
                .
              </p>
            </div>
          ) : filteredTherapists.length === 0 ? (
            <div className="bg-white dark:bg-[#1e111b] border border-[#ecd8d4] dark:border-pink-500/20 rounded-3xl p-10 text-center space-y-4 card-soft-rose">
              <p className="text-base text-stone-800 dark:text-stone-200 font-medium">
                No match. Try another specialty or{' '}
                <Link to="/contact" className="text-[#8f2940] dark:text-rose-300 font-semibold underline">
                  contact us
                </Link>
                .
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="px-6 py-2.5 rounded-full bg-dustyRose hover:bg-dustyRose-hover text-white text-xs font-semibold uppercase tracking-widest cursor-pointer"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredTherapists.map((doc, idx) => (
                <article
                  key={doc._id || doc.slug}
                  className="bg-white dark:bg-[#1e111b] border border-[#ecd8d4] dark:border-pink-500/20 rounded-3xl overflow-hidden card-soft-rose hover:border-dustyRose/60 transition-all flex flex-col justify-between group"
                >
                  <div>
                    {/* Doctor Photo Link */}
                    <Link
                      to={`/therapists/${doc.slug}`}
                      className="block h-72 overflow-hidden relative"
                    >
                      <TherapistAvatar
                        src={doc.imageUrl}
                        name={doc.name}
                        alt={doc.alt}
                        width={600}
                        height={400}
                        loading={idx < 3 ? 'eager' : 'lazy'}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                      <div className="absolute top-4 right-4 px-3 py-1 rounded-full bg-white/95 dark:bg-[#140b12]/95 backdrop-blur-md text-xs font-semibold text-stone-900 dark:text-rose-200 border border-[#e3c3bd] dark:border-pink-500/30 flex items-center gap-1.5 shadow-sm">
                        <Award aria-hidden="true" className="w-3.5 h-3.5 text-[#8f2940] dark:text-rose-300" />
                        <span>{doc.experienceYears}+ Years Exp</span>
                      </div>
                    </Link>

                    {/* Doctor Details */}
                    <div className="p-6 sm:p-7 space-y-3.5">
                      <div>
                        <h3 className="font-editorial text-2xl font-normal text-stone-900 dark:text-rose-100">
                          <Link
                            to={`/therapists/${doc.slug}`}
                            className="hover:text-[#8f2940] dark:hover:text-rose-300 transition-colors"
                          >
                            {doc.name}
                          </Link>
                        </h3>
                        <p className="text-xs font-semibold text-[#8f2940] dark:text-rose-300 uppercase tracking-wider mt-1">
                          {doc.qualification} • {doc.role}
                        </p>
                      </div>

                      <div className="inline-block px-3 py-1 rounded-full bg-[#faecea] dark:bg-[#2a1725] border border-[#e3c3bd] dark:border-pink-500/20 text-xs text-[#8f2940] dark:text-rose-200 font-semibold">
                        {doc.specialization}
                      </div>

                      <p className="text-base text-stone-700 dark:text-stone-300 leading-[1.6] line-clamp-2 font-normal">
                        {doc.summary}
                      </p>

                      {/* Session mode, languages & next available */}
                      <div className="pt-1 space-y-1.5 text-sm text-stone-700 dark:text-stone-300">
                        <p className="flex items-center gap-2">
                          <Video aria-hidden="true" className="w-4 h-4 text-[#8f2940] dark:text-rose-300 shrink-0" />
                          <span>{doc.sessionModes.join(' / ')}</span>
                          <span aria-hidden="true">•</span>
                          <Globe aria-hidden="true" className="w-4 h-4 text-[#8f2940] dark:text-rose-300 shrink-0" />
                          <span>{doc.languages.join(', ')}</span>
                        </p>
                        <p className="flex items-center gap-2 text-xs text-[#5c404d] dark:text-stone-400">
                          <Clock aria-hidden="true" className="w-3.5 h-3.5 text-[#8f2940] dark:text-rose-300 shrink-0" />
                          <span>{doc.nextAvailable}</span>
                        </p>
                      </div>

                      <div className="pt-1">
                        <a
                          href={`/therapists/${doc.slug}`}
                          onClick={(e) => {
                            if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                              e.preventDefault();
                              navigate(`/therapists/${doc.slug}`);
                            }
                          }}
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#8f2940] dark:text-rose-300 hover:underline"
                        >
                          <span>View full profile</span>
                          <ArrowRight aria-hidden="true" className="w-4 h-4" />
                        </a>
                      </div>
                    </div>
                  </div>

                  {/* Primary Booking CTA */}
                  <div className="p-6 sm:p-7 pt-0">
                    <Link
                      to={`/book?therapistId=${encodeURIComponent(doc._id || '')}&doctor=${encodeURIComponent(doc.name)}`}
                      className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-full bg-dustyRose hover:bg-dustyRose-hover text-white text-xs font-semibold uppercase tracking-widest shadow-md shadow-dustyRose/25 hover:scale-[1.02] active:scale-98 transition-all duration-300"
                    >
                      <Calendar aria-hidden="true" className="w-4 h-4 shrink-0" />
                      <span>Book with {doc.firstName}</span>
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Sticky Mobile Consultation CTA */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#fdf9f7]/95 dark:bg-[#140b12]/95 backdrop-blur-md border-t border-[#e3c3bd] dark:border-[#3e2237] px-4 py-3 shadow-lg">
        <Link
          to="/book"
          className="w-full flex items-center justify-center gap-2 py-3 px-5 rounded-full bg-dustyRose hover:bg-dustyRose-hover text-white text-xs font-semibold uppercase tracking-widest shadow-md shadow-dustyRose/25"
        >
          <Calendar aria-hidden="true" className="w-4 h-4 shrink-0" />
          <span>Book a free 15-min consultation</span>
        </Link>
      </div>
    </>
  );
};

export default Therapists;
