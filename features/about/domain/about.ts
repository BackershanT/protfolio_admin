export interface AboutFeature {
  id: string;
  title: string;
  description: string;
  iconName: string;
  sortOrder: number;
  createdAt: string;
}

export interface CreateAboutFeatureInput {
  title: string;
  description: string;
  iconName: string;
  sortOrder: number;
}

export interface UpdateAboutFeatureInput extends CreateAboutFeatureInput {
  id: string;
}

export interface AboutListResult {
  features: AboutFeature[];
  error?: string;
}

export interface AboutActionResult {
  ok: boolean;
  feature?: AboutFeature;
  error?: string;
}
