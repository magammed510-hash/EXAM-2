import { keys } from '../api/queries';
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

export function useDebtModal(enabled: boolean) {
  const dialog = useRef(null);
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  const { data: contacts = [] } = useQuery({
    enabled,
    queryKey: keys.contacts(),
    queryFn: getContacts,
  });
  const { data: folders = [] } = useQuery({
    enabled,
    queryKey: keys.folders(),
    queryFn: getFolders,
  });

  const { register, handleSubmit, control, reset, setValue, formState } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      amount: '',
      direction: 'they_owe_me',
      folder: '',
      date: '',
      description: '',
    },
  });

  async function saveDebt(form) {
    const name = form.name.toLowerCase();
    let contact = contacts.find((elem) => elem.name.toLowerCase() === name);

    if (!contact) {
      contact = await addContact({ name: form.name, folder_id: form.folder || undefined });
    }

    return addDebt({
      contact_id: contact.id,
      direction: form.direction,
      amount: form.amount,
      currency: 'TJS',
      description: form.description,
      due_date: form.date || undefined,
    });
  }

  const mutation = useMutation({
    mutationFn: saveDebt,
    onSuccess: () => {
      queryClient.invalidateQueries();
      onClose();
    },
  });
  const errors = formState.errors;
  const direction = useWatch({ control, name: 'direction' });

  function changeDate() {
    if (mutation.isError) mutation.reset();
  }

  function openDebt(direction) {
    mutation.reset();
    reset();
    setValue('direction', direction);
    dialog.current.showModal();
  }

  function onClose() {
    dialog.current.close();
  }

  function save(form) {
    mutation.mutate(form);
  }

  function openBorrow() {
    openDebt('i_owe_them');
  }

  function openLend() {
    openDebt('they_owe_me');
  }

  function selectBorrow() {
    setValue('direction', 'i_owe_them');
  }

  function selectLend() {
    setValue('direction', 'they_owe_me');
  }

  function clickOutside(event) {
    if (event.target === event.currentTarget) onClose();
  }

  const onSubmit = handleSubmit(save);

  return {
    t,
    dialog,
    contacts,
    folders,
    register,
    errors,
    direction,
    mutation,
    changeDate,
    openBorrow,
    openLend,
    selectBorrow,
    selectLend,
    onClose,
    clickOutside,
    onSubmit,
  };
}
