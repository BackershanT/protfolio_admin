export interface Project {
  name: string;
  description: string;
  imageUrl: string;
  projectType: string;
  companyName: string;
  technologies: string[];
  githubUrl: string;
  previewUrl: string;
  appStoreUrl: string;
  playStoreUrl: string;
  videosUrl: string;
  readMe: string;
  screenshots: string[];
  types: string[];
  createdAt: string;
}

export interface CreateProjectInput {
  name: string;
  description: string;
  imageUrl: string;
  projectType: string;
  companyName?: string;
  technologies: string[];
  githubUrl?: string;
  previewUrl?: string;
  appStoreUrl?: string;
  playStoreUrl?: string;
  videosUrl?: string;
  readMe?: string;
}

export interface UpdateProjectInput extends CreateProjectInput {
  originalName: string;
}

export interface ProjectListResult {
  projects: Project[];
  error?: string;
}

export interface ProjectActionResult {
  ok: boolean;
  project?: Project;
  error?: string;
}
