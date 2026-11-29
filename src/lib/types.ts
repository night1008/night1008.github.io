export interface PostTag {
  name: string;
  color: string;
}

export interface Post {
  id: number;
  number: number;
  title: string;
  slug: string;
  content: string;
  htmlContent?: string;
  summary: string;
  createdAt: string;
  updatedAt: string;
  tags: PostTag[];
  isPinned: boolean;
  commentsCount: number;
  wordCount: number;
  readingTime: number; // in minutes
  author: {
    name: string;
    avatarUrl: string;
    url: string;
  };
  issueUrl: string;
}
