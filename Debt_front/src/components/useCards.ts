import {keys} from '../api/queries';
import { useQuery } from '@tanstack/react-query';
import { getSummary } from '../api/requests';

export function useCards() {
  const { data } = useQuery({ queryKey: keys.summary(), queryFn: getSummary });

  if (!data) return null;

  const owesMe = data.outstanding.they_owe_me;
  const iOwe = data.outstanding.i_owe_them;

  return { owesMe, iOwe };
}
