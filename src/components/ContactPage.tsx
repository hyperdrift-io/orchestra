import type { Metadata } from 'next/types';
import { EnquiryForm } from './EnquiryForm';
import { enquiryCopy, type EnquiryLanguage } from '@/data/enquiry-copy';
import { pageMetadata } from '@/lib/site-metadata';
import { frenchTractionShareImage } from '@/lib/share-metadata';

type ContactQuery = Record<string, string | string[] | undefined>;
export type ContactPageProps = { searchParams: Promise<ContactQuery> };
export function contactMetadata(language: EnquiryLanguage): Metadata {
  const t = enquiryCopy[language];
  const languages = { en: '/contact', fr: '/fr/contact' };
  const base = pageMetadata(t.title, t.description, languages[language]);
  if (language === 'en') return { ...base, alternates: { canonical: languages.en, languages }, openGraph: { ...base.openGraph, locale: 'en_GB' } };
  // French visitors arrive from the French Traction pages: their link card stays Traction's, described in French.
  return { ...base, alternates: { canonical: languages.fr, languages },
    openGraph: { ...base.openGraph, locale: 'fr_FR', images: [frenchTractionShareImage] }, twitter: { ...base.twitter, images: [frenchTractionShareImage] } };
}

export async function ContactPage({ language, searchParams }: ContactPageProps & { language: EnquiryLanguage }) {
  const params = await searchParams;
  const situation = typeof params.situation === 'string' ? params.situation : undefined;
  const t = enquiryCopy[language];
  return <section id="contact"><h1>{t.heading}</h1><p>{t.lede}</p>
    <EnquiryForm language={language} paused={process.env.MIGRATION_PREVIEW === 'true'} situation={situation}
      quote={situation === 'subscription'} introduce={situation === 'partnership'} />
  </section>;
}
