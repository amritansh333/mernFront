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
}

export interface ProductInterestContext {
  category?: string;
  subcategory?: string;
  brand?: string;
  product?: string;
}
