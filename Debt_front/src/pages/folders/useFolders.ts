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

export const useFolderDetails = () =>
  useFolderDialog(
    useState({ id: null, name: '' }),
    useRef(null),
    useQuery({ queryKey: ['debts'], queryFn: getDebts }),
  );
const useFolderDialog = ([selected, setSelected], dialog, { data: debts = [] }) => ({
  dialog,
  selected,
  list: debts.filter((elem) => elem.folder_id === selected.id),
  openDetails(folder) {
    setSelected(folder);
    dialog.current.showModal();
  },
  closeDetails: () => dialog.current.close(),
});

export const useFolders = () =>
  useFolderActions(
    useTranslation(),
    useQueryClient(),
    useState(false),
    useForm({ resolver: zodResolver(schema), defaultValues: { name: '' } }),
    useQuery({ queryKey: ['debts'], queryFn: getDebts }),
    useQuery({ queryKey: ['folders'], queryFn: getFolders }),
  );
const useFolderActions = (
  { t },
  client,
  [open, setOpen],
  { register, handleSubmit, reset, formState },
  { data: debts = [] },
  { data: folders = [] },
) => ({
  t,
  open,
  register,
  formState,
  ...formActions(
    handleSubmit,
    useMutation({
      mutationFn: addFolder,
      onSuccess() {
        client.invalidateQueries({ queryKey: ['folders'] });
        reset();
        setOpen(false);
      },
    }),
  ),
  ...deleteActions(
    useMutation({ mutationFn: deleteFolder, onSuccess: () => client.invalidateQueries() }),
  ),
  openForm: () => setOpen(true),
  closeForm: () => setOpen(false),
  clickOutside(event) {
    if (event.target === event.currentTarget) setOpen(false);
  },

  folderList: [{ id: null, name: t('noFolder') }, ...folders],
  sumFolder: (id, direction) =>
    debts
      .filter((d) => d.folder_id === id && d.direction === direction)
      .reduce((sum, d) => sum + (d.amount - d.paid), 0),
});
const formActions = (handleSubmit, add) => ({
  add,
  onSubmit: handleSubmit((form) => add.mutate(form)),
});
const deleteActions = (remove) => ({ removeFolder: (id) => remove.mutate(id) });
