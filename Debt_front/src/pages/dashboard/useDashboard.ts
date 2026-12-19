import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { getSummary, getUser } from '../../api/requests';

const year = new Date().getFullYear();
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const paymentInfo = (elem) => ({
  elem,
  outgoing: elem.direction === 'i_owe_them',
  color: elem.direction === 'i_owe_them' ? 'red' : 'green',
  sign: elem.direction === 'i_owe_them' ? '-' : '+',
  date: new Date(elem.paid_at).toLocaleString(),
});
export const useDashboard = () => ({
  t: useTranslation().t,
  user: getUser(),
  summary: useQuery({ queryKey: ['summary'], queryFn: getSummary }).data,
  year,
  months,
});
