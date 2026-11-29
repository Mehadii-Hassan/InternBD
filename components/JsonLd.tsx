"use client";

import Script from "next/script";

interface JobPostingJsonLdProps {
  title: string;
  companyName: string;
  companyLogo?: string;
  location: string;
  description: string;
  datePosted: string;
  validThrough: string;
  employmentType: "FULL_TIME" | "PART_TIME" | "CONTRACTOR" | "TEMPORARY" | "INTERN" | "VOLUNTEER" | "OTHER";
  baseSalary?: {
    value: number;
    unitText: "HOUR" | "DAY" | "WEEK" | "MONTH" | "YEAR";
    currency: string;
  };
  hiringOrganization: {
    name: string;
    logo?: string;
    sameAs?: string[];
  };
  jobLocation: {
    address: {
      addressLocality: string;
      addressRegion?: string;
      addressCountry: string;
    };
  };
  identifier: {
    name: string;
    value: string;
  };
}

export function JobPostingJsonLd({ 
  title, 
  companyName, 
  companyLogo, 
  location, 
  description, 
  datePosted, 
  validThrough, 
  employmentType, 
  baseSalary, 
  hiringOrganization, 
  jobLocation, 
  identifier 
}: JobPostingJsonLdProps) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title,
    description,
    identifier,
    datePosted,
    validThrough,
    employmentType,
    hiringOrganization: {
      "@type": "Organization",
      name: hiringOrganization.name,
      logo: hiringOrganization.logo,
      sameAs: hiringOrganization.sameAs,
    },
    jobLocation: {
      "@type": "Place",
      address: {
        "@type": "PostalAddress",
        addressLocality: jobLocation.address.addressLocality,
        addressRegion: jobLocation.address.addressRegion,
        addressCountry: jobLocation.address.addressCountry,
      },
    },
    ...(baseSalary && {
      baseSalary: {
        "@type": "MonetaryAmount",
        currency: baseSalary.currency,
        value: {
          "@type": "QuantitativeValue",
          value: baseSalary.value,
          unitText: baseSalary.unitText,
        },
      },
    }),
  };

  return (
    <Script
      id="job-posting-json-ld"
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}

interface OrganizationJsonLdProps {
  name: string;
  url: string;
  logo: string;
  sameAs?: string[];
  contactPoint?: {
    telephone: string;
    contactType: string;
    availableLanguage: string[];
  };
}

export function OrganizationJsonLd({ 
  name, 
  url, 
  logo, 
  sameAs, 
  contactPoint 
}: OrganizationJsonLdProps) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name,
    url,
    logo,
    sameAs,
    ...(contactPoint && {
      contactPoint: {
        "@type": "ContactPoint",
        telephone: contactPoint.telephone,
        contactType: contactPoint.contactType,
        availableLanguage: contactPoint.availableLanguage,
      },
    }),
  };

  return (
    <Script
      id="organization-json-ld"
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}

interface BreadcrumbJsonLdProps {
  items: Array<{
    name: string;
    url: string;
  }>;
}

export function BreadcrumbJsonLd({ items }: BreadcrumbJsonLdProps) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };

  return (
    <Script
      id="breadcrumb-json-ld"
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}