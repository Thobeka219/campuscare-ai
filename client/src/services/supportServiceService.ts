import type { ServiceFilters, SupportService } from '../types';
import { ApiError, clone, delay } from './api';
import { store } from './store';

export async function getServices(
  filters: ServiceFilters = {},
): Promise<SupportService[]> {
  await delay();
  let results = store.services.filter((s) => s.isActive);

  if (filters.category) {
    results = results.filter((s) => s.category === filters.category);
  }
  if (filters.search) {
    const q = filters.search.toLowerCase();
    results = results.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.location.toLowerCase().includes(q),
    );
  }
  return clone(results);
}

export async function getService(id: string): Promise<SupportService> {
  await delay();
  const service = store.services.find((s) => s.id === id);
  if (!service) {
    throw new ApiError('Service not found', 404);
  }
  return clone(service);
}
