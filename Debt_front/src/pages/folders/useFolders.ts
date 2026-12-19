import { keys } from '../../api/queries';
import { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { addFolder, deleteFolder, getDebts, getFolders } from '../../api/requests';

const schema = z.object({
  name: z.string().min(1, 'required'),
});

export function useFolderDetails(debts) {
  const [selected, setSelected] = useState({ id: null, name: '' });
  const dialog = useRef(null);
  const list = debts.filter((elem) => elem.folder_id === selected.id);

  function openDetails(folder) {
    setSelected(folder);
    dialog.current.showModal();
  }

  function closeDetails() {
    dialog.current.close();
  }

  return { dialog, selected, list, openDetails, closeDetails };
}

export function useFolders() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  const [open, setOpen] = useState(false);

  const { data: folders = [] } = useQuery({ queryKey: keys.folders(), queryFn: getFolders });
  const { data: debts = [] } = useQuery({ queryKey: keys.debts(), queryFn: getDebts });

  const { register, handleSubmit, reset, formState } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { name: '' },
  });

  const add = useMutation({
    mutationFn: addFolder,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: keys.folders() });
      reset();
      setOpen(false);
    },
  });

  const remove = useMutation({
    mutationFn: deleteFolder,
    onSuccess: () => queryClient.invalidateQueries(),
  });

  function sumFolder(folderId, direction) {
    let total = 0;
    for (const elem of debts) {
      if (elem.folder_id === folderId && elem.direction === direction) {
        total += elem.amount - elem.paid;
      }
    }
    return total;
  }

  const folderList = [{ id: null, name: t('noFolder') }, ...folders];

  function openForm() {
    setOpen(true);
  }

  function closeForm() {
    setOpen(false);
  }

  function clickOutside(event) {
    if (event.target === event.currentTarget) closeForm();
  }

  function removeFolder(id) {
    remove.mutate(id);
  }

  const onSubmit = handleSubmit(function sendForm(form) {
    add.mutate(form);
  });

  return {
    t,
    open,
    debts,
    folderList,
    sumFolder,
    register,
    formState,
    add,
    openForm,
    closeForm,
    clickOutside,
    onSubmit,
    removeFolder,
  };
}
