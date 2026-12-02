export type ProjectCategory = 'Residencial' | 'Comercial' | 'Corporativo' | 'Salud / Especializada' | 'Urbanismo';

export type ProjectStatus = 'Ejecutado' | 'En ejecución' | 'Por ejecutar';

export interface ProjectMedia {
  type: 'render' | 'obra' | 'antes_despues' | 'planta' | 'interior';
  url: string;
  master8kUrl?: string;
  resolution?: string;
  caption: string;
  beforeUrl?: string; // For comparative urbanism or before/after
  afterUrl?: string;
}

export interface Project {
  id: string;
  number: string; // e.g., '01', '02', '03'
  title: string;
  subtitle: string;
  category: ProjectCategory;
  location: string;
  area: string;
  parcelArea?: string;
  levels?: string;
  status: ProjectStatus;
  statusYear?: string;
  heroImage: string;
  heroImage8k?: string;
  has8kMasters?: boolean;
  slogan: string;
  memoria: string;
  engineeringChallenge?: string;
  keyFeatures: string[];
  materials: string[];
  detailedMaterials?: {
    name: string;
    spec: string;
    application: string;
  }[];
  gallery: ProjectMedia[];
}

export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  description: string;
  scopeItems: string[];
  iconName: string;
}

export interface ValuePillar {
  number: string;
  title: string;
  description: string;
}

export interface InquiryFormData {
  name: string;
  email: string;
  phone: string;
  company?: string;
  projectType: ProjectCategory;
  location: string;
  estimatedArea: string;
  targetTimeline: string;
  budgetRange: string;
  comments: string;
}
