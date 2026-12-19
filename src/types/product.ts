export interface EntityImage {
  id: string;
  filename: string;
  url: string;
  alt?: string;
  format?: string;
  mimeType?: string;
  size?: number;
  width?: number;
  height?: number;
  order: number;
  createdAt?: string | null;
}

export interface ProductMaterial {
  _id: string;
  name: string;
  slug: string;
}

export interface ProductIndustry {
  _id: string;
  name: string;
  slug: string;
  path?: string;
}

export interface Product {
  _id: string;
  name: string;
  slug: string;
  description: string[];
  keyFeatures: string[];
  applications: string[];
  specifications: Record<string, string | string[]>;
  materials?: ProductMaterial[];
  industries?: ProductIndustry[];
  brochureId?: string | null;
  brochureInfo?: { name: string; description?: string } | null;
  hasBrochure?: boolean;
  image?: string;
  images?: EntityImage[];
  primaryImageId?: string | null;
}

export interface ProductInterestContext {
  category?: string;
  subcategory?: string;
  brand?: string;
  product?: string;
}
