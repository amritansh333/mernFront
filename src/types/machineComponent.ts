export type MachineComponentValue =
  string | number | boolean | string[] | number[] | null | undefined;

export interface MachineComponentHierarchyNode {
  _id?: string;
  id?: string;
  slug?: string;
  name?: string;
  title?: string;
  label?: string;
}

export interface MachineComponentHierarchy {
  experience?: MachineComponentHierarchyNode;
  category?: MachineComponentHierarchyNode;
  subCategory?: MachineComponentHierarchyNode;
  brand?: MachineComponentHierarchyNode;
  product?: MachineComponentHierarchyNode;
}

export interface MachineComponentMaterial {
  _id: string;
  id: string;
  name: string;
  slug: string;
}

export interface MachineComponentIndustry {
  _id: string;
  name: string;
  slug: string;
  path?: string;
}

export interface MachineComponentProduct {
  hierarchy: MachineComponentHierarchy;
  _id?: string;
  slug?: string;
  name?: string;
  description?: string | string[];
  path?: string;
  image?: string;
  keyFeatures?: string[];
  specifications?: Record<string, MachineComponentValue>;
  applications?: string[];
  machineComponentData?: MachineComponentDataDetails;
  seo?: MachineComponentSeo;
  downloads?: MachineComponentDownload[];
  materials?: MachineComponentMaterial[];
  industries?: MachineComponentIndustry[];
  brochureId?: string | null;
  hasBrochure?: boolean;
}

export interface MachineComponentDataDetails {
  summary?: string | string[];
  applications?: string[];
  specifications?: Record<string, MachineComponentValue>;
  downloads?: MachineComponentDownload[];
  order?: number;
  isVisible?: boolean;
}

export interface MachineComponentDownload {
  label?: string;
  url?: string;
}

export interface MachineSidebarNode {
  _id?: string;
  id?: string;
  slug?: string;
  name?: string;
  title?: string;
  label?: string;
  type?: string;
  path?: string;
  children?: MachineSidebarNode[];
}

export interface MachineComponentsData {
  experience?: string;
  sidebar?: MachineSidebarNode[];
  defaultProduct?: string;
  products?: Record<string, MachineComponentProduct>;
  materials?: MachineComponentMaterial[];
  paths?: Record<string, string>;
  downloads?: MachineComponentDownload[];
  seo?: MachineComponentSeo;
}

export interface MachineComponentsResponse {
  success?: boolean;
  data: MachineComponentsData;
}

export interface MachineComponentSeo {
  title?: string;
  description?: string;
  keywords?: string | string[];
  canonical?: string;
}
