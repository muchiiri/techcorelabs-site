import { Story } from '@/components/Story';
import { contact, content, site } from '@/content';

const organization = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: content.company,
  alternateName: 'Tech Core Labs',
  url: site.url,
  logo: `${site.url}/img/logo/symbol.png`,
  email: contact.email,
  telephone: contact.phone.replace(/\s+/g, ''),
  slogan: content.tagline,
  description: site.description,
};

export default function Page() {
  return (
    <>
      <Story />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organization) }} />
    </>
  );
}
