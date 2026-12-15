export interface Skill {
  id: number;
  name: string;
  image: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateSkillInput {
  name: string;
  image: string;
  isActive: boolean;
}

export interface UpdateSkillInput extends CreateSkillInput {
  id: number;
}

export interface SkillListResult {
  skills: Skill[];
  error?: string;
}

export interface SkillActionResult {
  ok: boolean;
  skill?: Skill;
  error?: string;
}
