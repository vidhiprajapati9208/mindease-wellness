// Central site configuration for MindEase Wellness Sanctuary.
// Edit placeholders below before deploying with your real clinic details.
import therapistsData from '../data/therapistsData.json';
import servicesData from '../data/servicesData.json';
import blogData from '../data/blogData.json';

export const SITE_CONFIG = {
  siteUrl: 'https://mindease-wellness.vercel.app',
  brandName: 'MindEase Wellness Sanctuary',
  shortName: 'MindEase',
  logoUrl: 'https://mindease-wellness.vercel.app/favicon.svg',
  email: 'sanctuary@mindease.com',

  // National Mental Health Helpline (India)
  crisisHelpline: {
    name: 'Tele-MANAS (24/7 Mental Health Helpline, India)',
    shortLabel: 'Tele-MANAS 24/7 Helpline (India)',
    number: '14416',
    tollFree: '1800-891-4416',
  },

  // Demo placeholders — replace with your verified clinic address & phone number
  contact: {
    isDemo: true,
    addressLine1: '123 Sanctuary Way, Wellness Gardens, Suite 400',
    addressLine2: 'Demo Clinic Address (Placeholder)',
    city: 'Bengaluru',
    region: 'KA',
    postalCode: '560001',
    country: 'IN',
    phoneDisplay: '+1 (800) 123-EASE (Demo)',
    phoneHref: 'tel:+18001233273',
    hoursWeekday: 'Mon – Fri: 8:00 AM – 8:00 PM',
    hoursWeekend: 'Sat – Sun: 9:00 AM – 4:00 PM',
  },

  // E-E-A-T trust strip — update with real registration/accreditation when ready
  credentialsStrip: {
    items: [
      'Licensed therapists',
      'Confidential sessions',
      'Secure and encrypted platform',
    ],
    // Replace placeholder text once clinic registration details are finalized
    registrationPlaceholder: 'Clinical Registration ID: [Add Verified Registration / Clinic ID]',
  },

  // Replace `src` with a local photo of your clinic or team (e.g. '/images/clinic-team.webp')
  aboutStoryImage: {
    isPlaceholder: true,
    src: 'https://images.unsplash.com/photo-1499209974431-9dddcece7f88?auto=format&fit=crop&fm=webp&w=900&q=75',
    alt: 'Calm sunlit space representing a peaceful online therapy and counselling sanctuary at MindEase',
    width: 900,
    height: 600,
    caption: 'Calm, confidential spaces designed for emotional safety (replace with your clinic or team photo in siteConfig.js).',
  },

  // Core clinical team loaded from client/src/data/therapistsData.json
  team: therapistsData,

  // Clinical services & replaceable image slots loaded from client/src/data/servicesData.json
  services: servicesData,

  // Blog categories and articles loaded from client/src/data/blogData.json
  blogCategories: blogData.categories,
  blogs: blogData.articles,
};
