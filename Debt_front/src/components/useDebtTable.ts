import { keys } from '../api/queries';
import { useSearchParams } from 'react-router-dom';
import { useMutationState } from '@tanstack/react-query';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { deleteDebt, getContacts, getDebts, getFolders } from '../api/requests';

export function debtDates(debt) {
  const start = new Date(debt.created_at).toLocaleDateString();
  if (!debt.due_date) return start;

  const end = new Date(debt.due_date).toLocaleDateString();
  return start + ' - ' + end;
}

export function useDebtTable(archive) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  const [params, setParams] = useSearchParams();
  const search = params.get('q') || '';
  const contact = params.get('contact') || '';
  const folder = params.get('folder') || '';
  const sort = params.get('sort') === 'amount' ? 'amount' : '';

  function update(name: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(name, value);
    else next.delete(name);
    if (name !== 'page') next.delete('page');
    setParams(next, { replace: name === 'q' });
  }

  const {
    data: debts = [],
    isPending,
    error,
  } = useQuery({
    queryKey: keys.debts(),
    queryFn: getDebts,
  });
  const { data: contacts = [] } = useQuery({
    queryKey: keys.contacts(),
    queryFn: getContacts,
  });
  const { data: folders = [] } = useQuery({
    queryKey: keys.folders(),
    queryFn: getFolders,
  });

  const remove = useMutation({
    mutationKey: ['deleteDebt'],
    mutationFn: deleteDebt,
    onSuccess: () => queryClient.invalidateQueries(),
  });

  // Hide pending rows only. On failure they reappear from the unchanged cache.
  const deleting = useMutationState({
    filters: { mutationKey: ['deleteDebt'], status: 'pending' },
    select: (m) => m.state.variables,
  });
  const textToFind = search.toLowerCase();
  const filtered = debts.filter((elem) => {
    if (deleting.includes(elem.id)) return false;
    const isPaid = elem.status === 'paid';
    if (archive && !isPaid) return false;
    if (!archive && isPaid) return false;
    if (contact && elem.contact_id !== contact) return false;
    if (folder && elem.folder_id !== folder) return false;

    return elem.contact_name.toLowerCase().includes(textToFind);
  });

  if (sort === 'amount') filtered.sort((a, b) => b.amount - a.amount);
  const pages = Math.max(1, Math.ceil(filtered.length / 10));
  const page = Math.min(pages, Math.max(1, Math.floor(Number(params.get('page')) || 1)));
  const list = filtered.slice((page - 1) * 10, page * 10);
  const controls = { page, pages, sort, update, error: error || remove.error };

  function searchText(event) {
    update('q', event.target.value);
  }

  function changeFolder(event) {
    update('folder', event.target.value);
  }

  function changeContact(event) {
    update('contact', event.target.value);
  }

  function removeDebt(id) {
    remove.mutate(id);
  }

  function debtInfo(debt) {
    const owedToMe = debt.direction === 'they_owe_me';
    const percent = Math.round((debt.paid / debt.amount) * 100) + '%';
    let details = debt.description;
    if (archive) {
      details = owedToMe ? t('owesMe') : t('iOwe');
    }
    return { owedToMe, percent, details };
  }

  return {
    t,
    controls,
    search,
    contact,
    folder,
    contacts,
    folders,
    list,
    isPending,
    searchText,
    changeContact,
    changeFolder,
    removeDebt,
    debtInfo,
  };
}
