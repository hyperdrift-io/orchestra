import { ContactPage, contactMetadata } from '@/components/ContactPage';

export const metadata = contactMetadata('fr');
export default function Page() {
  return <ContactPage language="fr" />;
}
