import { useQuery } from '@tanstack/react-query';
import { getRecommendedProjects, getPopularProjects, getRecentProjects } from '../api/recommendations';

export const useRecommendedProjects = (type = 'recommended') => {
  return useQuery({
    queryKey: ['recommendedProjects', type],
    queryFn: () => {
      switch (type) {
        case 'popular':
          return getPopularProjects();
        case 'recent':
          return getRecentProjects();
        default:
          return getRecommendedProjects();
      }
    },
    select: (data) => data.data
  });
};