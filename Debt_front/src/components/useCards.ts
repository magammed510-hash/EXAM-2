import { useQuery } from '@tanstack/react-query';
import { getSummary } from '../api/requests';

const totals = ({ data }) =>
  data
    ? {
        owesMe: data.outstanding.they_owe_me,
        iOwe: data.outstanding.i_owe_them,
      }
    : null;
export const useCards = () => totals(useQuery({ queryKey: ['summary'], queryFn: getSummary }));
