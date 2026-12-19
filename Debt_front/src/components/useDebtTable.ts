import { useState } from 'react';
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

  const [search, setSearch] = useState('');
  const [contact, setContact] = useState('');
  const [folder, setFolder] = useState('');

  const { data: debts = [], isPending } = useQuery({
    queryKey: ['debts'],
    queryFn: getDebts,
  });
  const { data: contacts = [] } = useQuery({
    queryKey: ['contacts'],
    queryFn: getContacts,
  });
  const { data: folders = [] } = useQuery({
    queryKey: ['folders'],
    queryFn: getFolders,
  });

  const remove = useMutation({
    mutationFn: deleteDebt,
    onSuccess: () => queryClient.invalidateQueries(),
  });

  const textToFind = search.toLowerCase();
  const list = debts.filter((elem) => {
    const isPaid = elem.status === 'paid';
    if (archive && !isPaid) return false;
    if (!archive && isPaid) return false;
    if (contact && elem.contact_id !== contact) return false;
    if (folder && elem.folder_id !== folder) return false;

    return elem.contact_name.toLowerCase().includes(textToFind);
  });

  function searchText(event) {
    setSearch(event.target.value);
  }

  function changeFolder(event) {
    setFolder(event.target.value);
  }

  function changeContact(event) {
    setContact(event.target.value);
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
