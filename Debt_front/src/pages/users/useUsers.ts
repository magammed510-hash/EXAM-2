import { useEffect, useRef } from 'react';
import { useQuery, useInfiniteQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryStates } from 'nuqs';
import { keys, usersQuery } from '../../api/queries';

export function useUsers() {
  const { t } = useTranslation();
  const [{ search, sort }, setFilters] = useQueryStates({
    search: parseAsString.withDefault(''),
    sort: parseAsString.withDefault('asc'),
  });
  const users = useQuery(usersQuery);
  const more = useRef<HTMLButtonElement>(null);

  // The API returns a single array. Page it locally without duplicating requests.
  const pages = useInfiniteQuery({
    queryKey: keys.pages(search, sort, users.dataUpdatedAt),
    enabled: users.isSuccess,
    initialPageParam: 0,
    queryFn: ({ pageParam }) => {
      const matches = users.data.filter((user) =>
        user.username.toLowerCase().includes(search.trim().toLowerCase()),
      );
      if (sort === 'desc') matches.reverse();
      const end = pageParam + 10;
      return { items: matches.slice(pageParam, end), next: end < matches.length ? end : undefined };
    },
    getNextPageParam: (last) => last.next,
    select: (data) => data.pages.flatMap((page) => page.items),
    gcTime: 30000,
  });
  const { fetchNextPage, hasNextPage, isFetchingNextPage } = pages;
  useEffect(() => {
    if (!more.current || !hasNextPage || isFetchingNextPage || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) void fetchNextPage({ cancelRefetch: false });
    });
    observer.observe(more.current);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage, search, sort]);

  function searchText(event) {
    void setFilters({ search: event.target.value });
  }
  function toggleSort() {
    void setFilters({ sort: sort === 'desc' ? 'asc' : 'desc' });
  }
  return {
    t,
    search,
    sort,
    toggleSort,
    list: pages.data ?? [],
    isPending: users.isPending,
    searchText,
    more,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    error: users.error || pages.error,
    retry: users.refetch,
    loading: pages.isPending,
  };
}
