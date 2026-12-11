export interface Post {
  id: number;
  title: string;
  description: string;
  image: string;
  publish_date: string; // "YYYY-MM-DD" (backend uses dateStrings: true)
  created_at: string;
  updated_at: string;
}

export type PostField = 'title' | 'description' | 'publish_date' | 'image';

export type FormErrors = Partial<Record<PostField, string>>;