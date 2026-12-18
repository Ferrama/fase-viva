import { contact, isEmail, site, social, telHref } from '../config/site';
import { categoryOf, isoInCordoba, postPath, type Post } from './posts';
import { absoluteUrl } from './url';

export type SeoProps = {
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  type?: 'website' | 'article';
  published?: string;
  modified?: string;
  section?: string;
  tags?: string[];
  noindex?: boolean;
  prev?: string;
  next?: string;
  jsonLd?: string;
};

const publisherLogo = () => ({
  '@type': 'ImageObject',
  url: absoluteUrl('/icons/icon-512.png'),
  width: 512,
  height: 512,
});

export function electricianGraph() {
  const origin = absoluteUrl('/');
  const business: Record<string, unknown> = {
    '@type': 'Electrician',
    '@id': `${origin}#negocio`,
    name: site.name,
    slogan: site.tagline,
    description:
      'Fase Viva es una marca de electricidad y domótica en Córdoba, Argentina. Esta primera etapa es un blog para hogares de la ciudad y de la provincia; los servicios de obra se anuncian más adelante.',
    url: origin,
    image: absoluteUrl('/og/home.png'),
    logo: publisherLogo(),
    founder: {
      '@type': 'Person',
      name: site.owner,
      url: absoluteUrl('/sobre/'),
    },
    address: {
      '@type': 'PostalAddress',
      addressLocality: site.city,
      addressRegion: site.region,
      addressCountry: site.country,
      ...(contact.streetAddress.trim() ? { streetAddress: contact.streetAddress.trim() } : {}),
    },
    areaServed: [
      {
        '@type': 'City',
        name: site.city,
        addressCountry: site.country,
        containedInPlace: { '@type': 'AdministrativeArea', name: site.region, addressCountry: site.country },
      },
      { '@type': 'AdministrativeArea', name: site.region, addressCountry: site.country },
    ],
    inLanguage: site.locale,
  };

  const email = contact.email.trim();
  if (isEmail(email)) business.email = email;
  const phone = contact.phone.trim();
  if (telHref(phone)) business.telephone = phone;
  if (social.length) business.sameAs = social.map((item) => item.href);

  return {
    '@context': 'https://schema.org',
    '@graph': [
      business,
      {
        '@type': 'WebSite',
        '@id': `${origin}#sitio`,
        url: origin,
        name: site.name,
        description: site.description,
        inLanguage: site.locale,
        publisher: { '@id': `${origin}#negocio` },
      },
    ],
  };
}

export function articleGraph(post: Post) {
  const url = absoluteUrl(postPath(post.id));
  const published = isoInCordoba(post.data.pubDate);
  const modified = isoInCordoba(post.data.updatedDate ?? post.data.pubDate);
  const graph: Record<string, unknown>[] = [
    {
      '@type': 'Article',
      '@id': `${url}#articulo`,
      headline: post.data.title,
      description: post.data.description,
      datePublished: published,
      dateModified: modified,
      inLanguage: site.locale,
      mainEntityOfPage: url,
      image: absoluteUrl(`/og/posts/${post.id}.png`),
      articleSection: categoryOf(post.data.category).label,
      keywords: post.data.tags.join(', '),
      author: {
        '@type': 'Person',
        name: site.owner,
        url: absoluteUrl('/sobre/'),
      },
      publisher: {
        '@type': 'Organization',
        name: site.name,
        url: absoluteUrl('/'),
        logo: publisherLogo(),
      },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Inicio', item: absoluteUrl('/') },
        { '@type': 'ListItem', position: 2, name: 'Blog', item: absoluteUrl('/blog/') },
        {
          '@type': 'ListItem',
          position: 3,
          name: categoryOf(post.data.category).label,
          item: absoluteUrl(`/blog/categoria/${post.data.category}/`),
        },
        { '@type': 'ListItem', position: 4, name: post.data.title, item: url },
      ],
    },
  ];

  if (post.data.faq?.length) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${url}#preguntas`,
      mainEntity: post.data.faq.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.a,
        },
      })),
    });
  }

  return { '@context': 'https://schema.org', '@graph': graph };
}

export function blogGraph(posts: Post[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: 'Blog de Fase Viva',
    description:
      'Notas de Fase Viva sobre electricidad y domótica para hogares de Córdoba.',
    url: absoluteUrl('/blog/'),
    inLanguage: site.locale,
    publisher: {
      '@type': 'Organization',
      name: site.name,
      url: absoluteUrl('/'),
      logo: publisherLogo(),
    },
    blogPost: posts.map((post) => ({
      '@type': 'BlogPosting',
      headline: post.data.title,
      description: post.data.description,
      url: absoluteUrl(postPath(post.id)),
      datePublished: isoInCordoba(post.data.pubDate),
      image: absoluteUrl(`/og/posts/${post.id}.png`),
    })),
  };
}
