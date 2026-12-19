export interface Category {
  _id: string;
  name: string;
  slug: string;
  description?: string[];
  image?: string;
  images?: EntityImage[];
  primaryImageId?: string | null;
  order?: number;
}

export interface SubCategory {
  _id: string;
  name: string;
  slug: string;
  description?: string[];
  image?: string;
  images?: EntityImage[];
  primaryImageId?: string | null;
  order?: number;
}

export interface Brand {
  _id: string;
  name: string;
  slug: string;
  description?: string[];
  image?: string;
  images?: EntityImage[];
  primaryImageId?: string | null;
  order?: number;
}

export interface Product {
  _id: string;
  name: string;
  slug: string;
  description?: string[];
  image?: string;
  images?: EntityImage[];
  primaryImageId?: string | null;
}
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
