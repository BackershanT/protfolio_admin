export type ProjectStatus = "draft" | "published";

export interface Project {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  status: ProjectStatus;
  tags: string[];
  liveUrl: string;
  repoUrl: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProjectInput {
  title: string;
  description: string;
  imageUrl: string;
  status: ProjectStatus;
  tags: string[];
  liveUrl?: string;
  repoUrl?: string;
}

export interface UpdateProjectInput extends CreateProjectInput {
  id: string;
}

export interface ProjectListResult {
  projects: Project[];
  tableMissing?: boolean;
  error?: string;
}

export interface ProjectActionResult {
  ok: boolean;
  project?: Project;
  error?: string;
}
