import { usePreferences } from '../../store/preferences';
import { useAppDispatch, useAppSelector, signOut, selectSession } from '../../store/session';
import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { getUser } from '../../api/requests';

const langs = [
  { code: 'en', label: 'GB English' },
  { code: 'ru', label: 'RU Русский' },
  { code: 'tj', label: 'TJ Тоҷикӣ' },
];

export function useProfile() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const user = getUser();
  const dark = usePreferences((state) => state.dark);
  const changeTheme = usePreferences((state) => state.changeTheme);
  const changeLang = usePreferences((state) => state.changeLang);
  const client = useQueryClient();
  const dispatch = useAppDispatch();
  const { signingOut } = useAppSelector(selectSession);

  async function exitAccount() {
    await dispatch(signOut());
    client.clear();
    navigate('/login', { replace: true });
  }

  return { signingOut, t, i18n, user, dark, langs, changeTheme, changeLang, exitAccount };
}
