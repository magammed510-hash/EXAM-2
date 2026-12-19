import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { getUsers } from '../../api/requests';

export function useUsers() {
  const { t } = useTranslation();
  const [search, setSearch] = useState('');

  const { data: users = [], isPending } = useQuery({ queryKey: ['users'], queryFn: getUsers });

  const textToFind = search.trim().toLowerCase();
  const list = users.filter((elem) => {
    return elem.username.toLowerCase().includes(textToFind);
  });

  function searchText(event) {
    setSearch(event.target.value);
  }

  return { t, search, list, isPending, searchText };
}
