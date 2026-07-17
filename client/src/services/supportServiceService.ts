import type { ServiceFilters, SupportService } from '../types';
import { api } from './http';
import { mapService, type ApiSupportService } from './mappers';

export async function getServices(
  filters: ServiceFilters = {},
): Promise<SupportService[]> {
  const params = new URLSearchParams();
  if (filters.category) params.set('category', filters.category);
  if (filters.search) params.set('search', filters.search);
  const query = params.toString();
  const data = await api<ApiSupportService[]>(
    `/services${query ? `?${query}` : ''}`,
  );
  return data.map(mapService);
}

export async function getService(id: string): Promise<SupportService> {
  const data = await api<ApiSupportService>(
    `/services/${encodeURIComponent(id)}`,
  );
  return mapService(data);
}
