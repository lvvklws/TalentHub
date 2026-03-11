import { useQuery } from '@tanstack/react-query';
import { getSkills, searchSkills } from '../api/skills';

export const useSkills = () => {
  return useQuery({
    queryKey: ['skills'],
    queryFn: getSkills,
    select: (data) => data.data
  });
};

export const useSearchSkills = (query) => {
  return useQuery({
    queryKey: ['skills', 'search', query],
    queryFn: () => searchSkills(query),
    enabled: query?.length > 1,
    select: (data) => data.data
  });
};