import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { addContact, deleteContact, getContacts, getDebts, getFolders } from '../../api/requests';

const schema = z.object({
  name: z.string().min(1, 'required'),
  phone: z.string(),
  note: z.string(),
  folder: z.string(),
});

export const useContacts = () =>
  useContactActions(
    useTranslation(),
    useQueryClient(),
    useState(false),
    useForm({
      resolver: zodResolver(schema),
      defaultValues: { name: '', phone: '', note: '', folder: '' },
    }),
    useQuery({ queryKey: ['debts'], queryFn: getDebts }),
    useQuery({ queryKey: ['folders'], queryFn: getFolders }),
    useState(''),
    useQuery({ queryKey: ['contacts'], queryFn: getContacts }),
  );
const useContactActions = (
  { t },
  client,
  [open, setOpen],
  { register, handleSubmit, reset, formState },
  { data: debts = [] },
  { data: folders = [] },
  [search, setSearch],
  { data: contacts = [] },
) => ({
  t,
  open,
  register,
  formState,
  ...formActions(
    handleSubmit,
    useMutation({
      mutationFn: ({ name, phone, note, folder }: any) =>
        addContact({ name, phone, note, folder_id: folder || undefined }),
      onSuccess() {
        client.invalidateQueries({ queryKey: ['contacts'] });
        reset();
        setOpen(false);
      },
    }),
  ),
  ...deleteActions(
    useMutation({ mutationFn: deleteContact, onSuccess: () => client.invalidateQueries() }),
  ),
  openForm: () => setOpen(true),
  closeForm: () => setOpen(false),
  clickOutside(event) {
    if (event.target === event.currentTarget) setOpen(false);
  },
  folders,
  search,
  searchText: (event) => setSearch(event.target.value),
  list: contacts.filter((elem) => elem.name.toLowerCase().includes(search.toLowerCase())),
  netTotal: (id) =>
    debts
      .filter((d) => d.contact_id === id)
      .reduce((sum, d) => sum + (d.direction === 'they_owe_me' ? 1 : -1) * (d.amount - d.paid), 0),
});
const formActions = (handleSubmit, add) => ({
  add,
  onSubmit: handleSubmit((form) => add.mutate(form)),
});
const deleteActions = (remove) => ({ removeContact: (id) => remove.mutate(id) });
