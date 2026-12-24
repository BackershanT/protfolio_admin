export interface BlogPost {
  title: string;
  date: string;
  time: string;
  technologies: string[];
  description: string;
  imageUrl: string;
}

export interface CreateBlogInput {
  title: string;
  date: string;
  time: string;
  technologies: string[];
  description: string;
  imageUrl: string;
}

export interface UpdateBlogInput extends CreateBlogInput {
  originalTitle: string;
}

export interface BlogListResult {
  blogs: BlogPost[];
  error?: string;
}

export interface BlogActionResult {
  ok: boolean;
  blog?: BlogPost;
  error?: string;
}
