import { useRef } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { addContact, addDebt, getContacts, getFolders } from '../api/requests';

const schema = z.object({
  name: z.string().min(1, 'required'),
  amount: z.coerce.number().positive('badAmount'),
  direction: z.string(),
  folder: z.string(),
  date: z.iso.date().or(z.literal('')),
  description: z.string(),
});

export const useDebtModal = (enabled: boolean) =>
  useDebtForm(
    useRef(null),
    useTranslation(),
    useQueryClient(),
    useQuery({ enabled, queryKey: ['contacts'], queryFn: getContacts }),
    useQuery({ enabled, queryKey: ['folders'], queryFn: getFolders }),
    useForm({
      resolver: zodResolver(schema),
      defaultValues: {
        name: '',
        amount: '',
        direction: 'they_owe_me',
        folder: '',
        date: '',
        description: '',
      },
    }),
  );
const findContact = (contacts, form) =>
  contacts.find((elem) => elem.name.toLowerCase() === form.name.toLowerCase()) ??
  addContact({ name: form.name, folder_id: form.folder || undefined });
const saveDebt = async (contacts, form) =>
  addDebt({
    contact_id: (await findContact(contacts, form)).id,
    direction: form.direction,
    amount: form.amount,
    currency: 'TJS',
    description: form.description,
    due_date: form.date || undefined,
  });
const useDebtForm = (
  dialog,
  { t },
  client,
  { data: contacts = [] },
  { data: folders = [] },
  { register, handleSubmit, control, reset, setValue, formState },
) =>
  modalActions(
    {
      dialog,
      t,
      contacts,
      folders,
      register,
      errors: formState.errors,
      direction: useWatch({ control, name: 'direction' }),
      mutation: useMutation({
        mutationFn: (form: any) => saveDebt(contacts, form),
        onSuccess() {
          client.invalidateQueries();
          dialog.current.close();
        },
      }),
    },
    handleSubmit,
    reset,
    setValue,
  );
const openDebt = (dialog, mutation, reset, setValue, direction) => {
  mutation.reset();
  reset();
  setValue('direction', direction);
  dialog.current.showModal();
};
const modalActions = (state, handleSubmit, reset, setValue) => ({
  ...state,
  changeDate() {
    if (state.mutation.isError) state.mutation.reset();
  },
  onClose: () => state.dialog.current.close(),
  clickOutside(event) {
    if (event.target === event.currentTarget) state.dialog.current.close();
  },
  openBorrow: () => openDebt(state.dialog, state.mutation, reset, setValue, 'i_owe_them'),
  openLend: () => openDebt(state.dialog, state.mutation, reset, setValue, 'they_owe_me'),
  selectBorrow: () => setValue('direction', 'i_owe_them'),
  selectLend: () => setValue('direction', 'they_owe_me'),
  onSubmit: handleSubmit((form) => state.mutation.mutate(form)),
});
