import { useQuery } from '@tanstack/react-query';
import { productsApi } from '../services/api';
import { PaginationPayload, PaginationParams } from '../types/pagination';

export function usePaginatedProducts(params: PaginationParams) {
  return useQuery<PaginationPayload<any>>({
    // ✅ Composite Query Key — dynamic pagination state
    queryKey: ['products', { page: params.page, limit: params.limit }],
    queryFn: () => productsApi.getPaginated(params),
    // ✅ keepPreviousData — prevents UI flash on page change
    placeholderData: (previousData) => previousData,
  });
}