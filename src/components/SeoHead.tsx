import { useEffect } from 'react';
import { useHospital } from '../context/HospitalContext';

export function SeoHead({
  title,
  description,
  schema,
  type = 'website',
}: {
  title: string;
  description: string;
  schema?: Record<string, unknown>;
  type?: 'website' | 'article';
}) {
  const { settings } = useHospital();

  useEffect(() => {
    document.title = title;

    const ensureMeta = (attr: 'name' | 'property', key: string, content: string) => {
      let el = document.querySelector(`meta[${attr}="${key}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    ensureMeta('name', 'description', description);
    ensureMeta('property', 'og:title', title);
    ensureMeta('property', 'og:description', description);
    ensureMeta('property', 'og:type', type);
    ensureMeta('property', 'og:site_name', settings?.hospitalName || 'Sunand Hospital');
    ensureMeta('name', 'twitter:card', 'summary_large_image');
    ensureMeta('name', 'twitter:title', title);
    ensureMeta('name', 'twitter:description', description);

    const existingCanon = document.querySelector('link[rel="canonical"]');
    const canonicalEl = existingCanon || document.createElement('link');
    canonicalEl.setAttribute('rel', 'canonical');
    canonicalEl.setAttribute('href', window.location.href.split('#')[0]);
    if (!existingCanon) document.head.appendChild(canonicalEl);

    const dynamicSchema =
      schema ||
      ({
        '@context': 'https://schema.org',
        '@type': 'MedicalOrganization',
        name: settings?.hospitalName || 'Sunand Hospital',
        alternateName: settings?.shortName || 'Sunand',
        slogan: settings?.tagline || 'Care That Puts You First.',
        description:
          settings?.seoDescription ||
          'At Sunand Hospital, quality healthcare begins with compassion, trust, and a commitment to every patient well-being.',
        ...(settings?.detailsConfirmed && settings?.phone
          ? { telephone: settings.phone }
          : {}),
        ...(settings?.detailsConfirmed
          ? {
              address: {
                '@type': 'PostalAddress',
                streetAddress: [settings.addressLine1, settings.addressLine2].filter(Boolean).join(', '),
                addressLocality: settings.cityStatePin,
                addressCountry: settings.country || 'IN',
              },
            }
          : {}),
      } as Record<string, unknown>);

    let scriptEl = document.getElementById('sunand-ld-json');
    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.id = 'sunand-ld-json';
      scriptEl.setAttribute('type', 'application/ld+json');
      document.head.appendChild(scriptEl);
    }
    scriptEl.textContent = JSON.stringify(dynamicSchema);
  }, [title, description, schema, type, settings]);

  return null;
}

export const SUNAND_ORG_SCHEMA: Record<string, unknown> = {
  '@context': 'https://schema.org',
  '@type': 'MedicalOrganization',
  name: 'Sunand Hospital',
  alternateName: 'Sunand',
  slogan: 'Care That Puts You First.',
  description:
    'Compassionate, patient-centred healthcare institution offering structured medical consultations and preventive health information.',
};
