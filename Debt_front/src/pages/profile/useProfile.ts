import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { getUser, logout } from '../../api/requests';

const langs = [
  { code: 'en', label: 'GB English' },
  { code: 'ru', label: 'RU Русский' },
  { code: 'tj', label: 'TJ Тоҷикӣ' },
];

export const useProfile = () =>
  profileActions(
    useTranslation(),
    useNavigate(),
    useState(localStorage.getItem('theme') === 'dark'),
  );
const profileActions = ({ t, i18n }, navigate, [dark, setDark]) => ({
  t,
  i18n,
  user: getUser(),
  dark,
  langs,
  changeTheme: () => {
    const nextDark = !dark;
    setDark(nextDark);
    document.body.classList.toggle('dark', nextDark);
    localStorage.setItem('theme', nextDark ? 'dark' : 'light');
  },

  changeLang: (code) => {
    localStorage.setItem('lang', code);
    i18n.changeLanguage(code);
  },

  exitAccount: () => {
    logout();
    navigate('/login');
  },
});
