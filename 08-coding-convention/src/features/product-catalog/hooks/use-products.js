import { useEffect, useState } from 'react';

import { fetchJson } from '@/lib/api-client.js';

import { PRODUCTS_ENDPOINT } from '../constants.js';

/**
 * Tải danh sách sản phẩm 1 lần khi mount.
 * AbortController huỷ request khi unmount (và lần mount thử của StrictMode)
 * → không setState trên component đã gỡ.
 */
export function useProducts() {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    fetchJson(PRODUCTS_ENDPOINT, { signal: controller.signal })
      .then((data) => setProducts(data.products))
      .catch((error) => {
        if (error.name !== 'AbortError') setErrorMessage(error.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    return () => controller.abort();
  }, []);

  return { products, isLoading, errorMessage };
}
