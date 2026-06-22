import { useQuery } from '@tanstack/react-query';
import { postsApi } from '../services/api';
import { Post } from '../types/post';

export function usePosts() {
  return useQuery<Post[]>({
    queryKey: ['posts'],
    queryFn: async () => {
      // ✅ 5 second delay — loading state dikhega
      await new Promise(resolve => setTimeout(resolve, 5000));
      return postsApi.getAll();
    },
  });
}