import React from 'react';
import { Helmet } from 'react-helmet-async';
import { SITE_CONFIG } from '../config/siteConfig';

const TherapistsItemListSchema = ({ therapists = [] }) => {
  if (!Array.isArray(therapists) || therapists.length === 0) {
    return null;
  }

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
        jobTitle: doc.role || doc.roleTitle || 'Clinical Therapist',
        ...(doc.imageUrl ? { image: doc.imageUrl } : {}),
        url: `${SITE_CONFIG.siteUrl}/therapists/${doc.slug}`,
      },
    })),
  };

  return (
    <Helmet>
      <script type="application/ld+json">{JSON.stringify(itemListSchema)}</script>
    </Helmet>
  );
};

export default TherapistsItemListSchema;
