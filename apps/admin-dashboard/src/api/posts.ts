import { apiClient } from './client';

export interface Post {
  _id: string;
  userId: number;
  chatId: number;
  keywords: string;
  generatedContent: Array<{
    title: string;
    content: string;
  }>;
  status: 'draft' | 'pending' | 'published';
  createdAt: string;
  updatedAt: string;
}

export interface CreatePostDto {
  userId: number;
  chatId: number;
  keywords: string;
  generatedContent: Array<{
    title: string;
    content: string;
  }>;
  status?: 'draft' | 'pending' | 'published';
}

export interface UpdatePostDto extends Partial<CreatePostDto> {}

export const postsApi = {
  getAll: async (): Promise<Post[]> => {
    const response = await apiClient.get<Post[]>('/posts');
    return response.data;
  },

  getById: async (id: string): Promise<Post> => {
    const response = await apiClient.get<Post>(`/posts/${id}`);
    return response.data;
  },

  create: async (data: CreatePostDto): Promise<Post> => {
    const response = await apiClient.post<Post>('/posts', data);
    return response.data;
  },

  update: async (id: string, data: UpdatePostDto): Promise<Post> => {
    const response = await apiClient.patch<Post>(`/posts/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/posts/${id}`);
  },
};
