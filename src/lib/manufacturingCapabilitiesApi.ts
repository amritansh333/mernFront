import api from "@/lib/api";

export interface ManufacturingMedia {
  _id?: string;
  type: "image" | "video";
  originalFilename?: string;
  url: string;
  title?: string;
  caption?: string;
  altText?: string;
  description?: string;
  associatedName?: string;
  poster?: string;
  displayOrder?: number;
  featured?: boolean;
  category?: string;
  tags?: string[];
  width?: number;
  height?: number;
  duration?: number;
  fileSize?: number;
  mimeType?: string;
  aspectRatio?: string;
  focalPoint?: string;
  seoDescription?: string;
}

export interface ManufacturingFAQ {
  question: string;
  answer: string;
}

export interface ManufacturingCapability {
  _id: string;
  title: string;
  slug: string;
  shortDescription?: string;
  detailedDescription?: string;
  category?: string;
  displayOrder?: number;
  status: "draft" | "published" | "archived";
  featured?: boolean;
  publishedAt?: string;
  media?: ManufacturingMedia[];
  tags?: string[];

  additionalInfo?: {
    manufacturingProcess?: string;
    machineName?: string;
    facilityName?: string;
    materialsHandled?: string[];
    productionCapability?: string;
    technicalDetails?: string;
    specifications?: string;
    applications?: string[];
    relatedCapabilities?: ManufacturingCapability[];
    faqs?: ManufacturingFAQ[];
  };

  seo?: {
    title?: string;
    description?: string;
    keywords?: string[];
    canonicalUrl?: string;
    ogTitle?: string;
    ogDescription?: string;
    ogImage?: string;
  };

  createdAt?: string;
  updatedAt?: string;
}

export async function getManufacturingCapabilities() {
  const response = await api.get<{ data: ManufacturingCapability[] }>(
    "/manufacturing-capabilities",
  );

  return response.data.data;
}
