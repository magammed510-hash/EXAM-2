import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { getUsers } from '../../api/requests';

export const useUsers = () =>
  userList(useTranslation(), useState(''), useQuery({ queryKey: ['users'], queryFn: getUsers }));
const userList = ({ t }, [search, setSearch], { data: users = [], isPending }) => ({
  t,
  search,
  isPending,
  searchText: (event) => setSearch(event.target.value),
  list: users.filter((elem) => elem.username.toLowerCase().includes(search.trim().toLowerCase())),
});
