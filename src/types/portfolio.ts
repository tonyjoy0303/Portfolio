export interface ProfileStats {
  projectsCount: number;
  internshipsCount: number;
  certificationsCount: number;
  cgpa: string;
}

export interface ProfileData {
  name: string;
  titles: string[];
  bio: string;
  location: string;
  email: string;
  github: string;
  linkedin: string;
  phone?: string;
  avatar?: string;
  resumeUrl: string;
  stats: ProfileStats;
}

export interface SkillCategory {
  id: string;
  category: string;
  skills: string[];
  icon: string;
}

export interface SpecializedService {
  id: string;
  title: string;
  desc: string;
  icon: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  desc: string;
  tags: string[];
  image: string;
  github: string;
  live?: string;
  featured?: boolean;
}

export interface ExperienceItem {
  id: string;
  period: string;
  title: string;
  org: string;
  points: string[];
  tags: string[];
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  period: string;
  score: string;
  desc: string;
  highlights: string[];
}

export interface CertificationItem {
  id: string;
  title: string;
  level: string;
  icon: string;
}

export interface CourseworkCategory {
  id: string;
  title: string;
  items: string[];
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  createdAt: string;
  read: boolean;
}

export interface PortfolioData {
  profile: ProfileData;
  skillCategories: SkillCategory[];
  services: SpecializedService[];
  projects: ProjectItem[];
  experiences: ExperienceItem[];
  education: EducationItem[];
  certifications: CertificationItem[];
  coursework: CourseworkCategory[];
  messages: ContactMessage[];
}
