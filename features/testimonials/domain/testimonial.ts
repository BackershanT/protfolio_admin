export interface Testimonial {
  id: number;
  name: string;
  role: string;
  company: string;
  content: string;
  avatarUrl: string;
  rating: number;
  isFeatured: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTestimonialInput {
  name: string;
  role: string;
  company: string;
  content: string;
  avatarUrl: string;
  rating: number;
  isFeatured: boolean;
}

export interface UpdateTestimonialInput extends CreateTestimonialInput {
  id: number;
}

export interface TestimonialListResult {
  testimonials: Testimonial[];
  error?: string;
}

export interface TestimonialActionResult {
  ok: boolean;
  testimonial?: Testimonial;
  error?: string;
}
