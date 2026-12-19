import { keys } from '../../api/queries';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { getSummary, getUser } from '../../api/requests';

const year = new Date().getFullYear();
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function paymentInfo(payment) {
  const outgoing = payment.direction === 'i_owe_them';
  const color = outgoing ? 'red' : 'green';
  const sign = outgoing ? '-' : '+';
  const date = new Date(payment.paid_at).toLocaleString();
  return { outgoing, color, sign, date };
}

export function useDashboard() {
  const { t } = useTranslation();
  const user = getUser();

  const { data: summary } = useQuery({ queryKey: keys.summary(), queryFn: getSummary });

  return { t, user, summary, year, months };
}
