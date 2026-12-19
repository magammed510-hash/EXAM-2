import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { deleteDebt, getContacts, getDebts, getFolders } from '../api/requests';

const formatDate = (date) => new Date(date).toLocaleDateString();
export const debtDates = (debt) =>
  [formatDate(debt.created_at), debt.due_date && formatDate(debt.due_date)]
    .filter(Boolean)
    .join(' - ');
export const useDebtTable = (archive) =>
  useDebtRows(
    archive,
    useTranslation(),
    useQueryClient(),
    useState(''),
    useState(''),
    useState(''),
    useQuery({ queryKey: ['debts'], queryFn: getDebts }),
    useQuery({ queryKey: ['contacts'], queryFn: getContacts }),
    useQuery({ queryKey: ['folders'], queryFn: getFolders }),
  );
const useDebtRows = (
  archive,
  { t },
  client,
  [search, setSearch],
  [contact, setContact],
  [folder, setFolder],
  { data: debts = [], isPending },
  { data: contacts = [] },
  { data: folders = [] },
) => ({
  t,
  search,
  contact,
  folder,
  contacts,
  folders,
  isPending,
  list: debts.filter(
    (elem) =>
      (elem.status === 'paid') === archive &&
      (!contact || elem.contact_id === contact) &&
      (!folder || elem.folder_id === folder) &&
      elem.contact_name.toLowerCase().includes(search.toLowerCase()),
  ),
  searchText: (e) => setSearch(e.target.value),
  changeContact: (e) => setContact(e.target.value),
  changeFolder: (e) => setFolder(e.target.value),
  removeDebt: useMutation({ mutationFn: deleteDebt, onSuccess: () => client.invalidateQueries() })
    .mutate,
  debtInfo: (elem) => ({
    elem,
    owedToMe: elem.direction === 'they_owe_me',
    percent: Math.round((elem.paid / elem.amount) * 100) + '%',
    details: archive ? t(elem.direction === 'they_owe_me' ? 'owesMe' : 'iOwe') : elem.description,
  }),
});
