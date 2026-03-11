import { useQuery } from '@tanstack/react-query';
import { globalSearch } from '../api/search';

export const useSearch = (query, type = 'all', page = 1) => {
  return useQuery({
    queryKey: ['search', query, type, page],
    queryFn: () => globalSearch(query, type, page),
    enabled: !!query && query.length >= 2,
    select: (data) => data.data
  });
};