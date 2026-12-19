import { QueryClient, queryOptions } from '@tanstack/react-query';
import { getUsers } from './requests';

export const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30000, gcTime: 300000, retry: 1 } },
});
export const keys = {
  debts: () => ['debts'] as const,
  contacts: () => ['contacts'] as const,
  folders: () => ['folders'] as const,
  summary: () => ['summary'] as const,
  users: () => ['users'] as const,
  pages: (search: string, sort: string, version: number) =>
    ['userPages', search, sort, version] as const,
};
export const usersQuery = queryOptions({ queryKey: keys.users(), queryFn: getUsers });
