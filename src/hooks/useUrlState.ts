import { useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';

/** URL 查询参数的局部更新：值为 null / 空串时删除该参数，其余参数保持不变 */
export type SearchParamPatch = Record<string, string | null>;

export interface UrlStateApi {
  searchParams: URLSearchParams;
  update: (patch: SearchParamPatch, options?: { replace?: boolean }) => void;
}

export function useUrlState(): UrlStateApi {
  const [searchParams, setSearchParams] = useSearchParams();

  const update = useCallback(
    (patch: SearchParamPatch, options?: { replace?: boolean }) => {
      const next = new URLSearchParams(searchParams);
      Object.keys(patch).forEach((key) => {
        const value = patch[key];
        if (value === null || value === '') next.delete(key);
        else next.set(key, value);
      });
      setSearchParams(next, { replace: options?.replace ?? true });
    },
    [searchParams, setSearchParams],
  );

  return { searchParams, update };
}
