import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { getUser, logout } from '../../api/requests';

const langs = [
  { code: 'en', label: 'GB English' },
  { code: 'ru', label: 'RU Русский' },
  { code: 'tj', label: 'TJ Тоҷикӣ' },
];

export function useProfile() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const user = getUser();
  const [dark, setDark] = useState(localStorage.getItem('theme') === 'dark');

  const changeTheme = () => {
    const nextDark = !dark;
    setDark(nextDark);
    document.body.classList.toggle('dark', nextDark);
    localStorage.setItem('theme', nextDark ? 'dark' : 'light');
  };

  const changeLang = (code) => {
    localStorage.setItem('lang', code);
    i18n.changeLanguage(code);
  };

  const exitAccount = () => {
    logout();
    navigate('/login');
  };

  return { t, i18n, user, dark, langs, changeTheme, changeLang, exitAccount };
}
