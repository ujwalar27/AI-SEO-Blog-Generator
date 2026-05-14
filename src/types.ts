export enum BlogStatus {
  DRAFT = 'draft',
  PUBLISHED = 'published',
  ARCHIVED = 'archived'
}

export interface BlogArticle {
  id: string;
  userId: string;
  title: string;
  content: string;
  excerpt: string;
  keywords: string[];
  seoScore: number;
  status: BlogStatus;
  createdAt: any; // Can be number or Timestamp
  updatedAt: any;
  sources?: string[];
  metaTitle?: string;
  metaDescription?: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string | null;
  createdAt: any;
  updatedAt: any;
  subscriptionTier: string;
}
