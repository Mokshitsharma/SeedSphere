import { api } from '../lib/api';
import type { Product } from '../types';

export const fetchProducts = () => api<Product[]>('/api/products');

export const fetchProductById = (id: string) =>
  api<Product>(`/api/products/${encodeURIComponent(id)}`).catch((error) => {
    if (error.status === 404) return null;
    throw error;
  });
