import { useEffect, useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { logout } from '../api/requests';
import { api, apiErrorMessage } from '../api/api';
import type { User } from '../api/types';
import { useTranslation } from 'react-i18next';

function expiresAt(token: string | null) {
  if (!token) return 0;
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const { exp } = JSON.parse(atob(payload));
    return Number.isFinite(exp) ? exp * 1000 : 0;
  } catch {
    return 0;
  }
}

export default function RequireSession() {
  const token = localStorage.getItem('token');
  const expiry = expiresAt(token);
  const { t } = useTranslation();
  const [verified, setVerified] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const client = useQueryClient();
  const navigate = useNavigate();

  useEffect(() => {
    let timer: number;
    function endSession() {
      if (token === localStorage.getItem('token')) logout();
      client.clear();
      navigate('/login', { replace: true });
    }
    function check() {
      window.clearTimeout(timer);
      const remaining = expiry - Date.now();
      if (!localStorage.getItem('token') || remaining <= 0 || !localStorage.getItem('user')) {
        endSession();
      } else if (token !== localStorage.getItem('token')) {
        client.clear();
        window.location.reload();
      } else {
        timer = window.setTimeout(check, Math.min(remaining, 2147483647));
      }
    }
    check();
    window.addEventListener('session-expired', endSession);
    window.addEventListener('focus', check);
    window.addEventListener('storage', check);
    document.addEventListener('visibilitychange', check);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('session-expired', endSession);
      window.removeEventListener('focus', check);
      window.removeEventListener('storage', check);
      document.removeEventListener('visibilitychange', check);
    };
  }, [token, expiry, client, navigate]);

  useEffect(() => {
    if (!token || expiry <= Date.now() || !localStorage.getItem('user')) return;
    const controller = new AbortController();

    async function verify() {
      try {
        const { data } = await api.get<User>('/users/me', {
          signal: controller.signal,
          timeout: 10000,
        });
        if (controller.signal.aborted || token !== localStorage.getItem('token')) return;
        if (!data?.id || !data.username || expiry <= Date.now()) {
          window.dispatchEvent(new Event('session-expired'));
          return;
        }
        localStorage.setItem('user', JSON.stringify(data));
        setVerified(token);
      } catch (err) {
        if (!controller.signal.aborted) setError(apiErrorMessage(err));
      }
    }
    void verify();
    return () => controller.abort();
  }, [token, expiry, attempt]);

  if (error) {
    return (
      <div role="alert">
        {error}
        <button
          onClick={() => {
            setError('');
            setAttempt(attempt + 1);
          }}
        >
          {t('retry')}
        </button>
      </div>
    );
  }
  if (!token || verified !== token) return <p className="center">{t('loading')}</p>;
  return <Outlet />;
}
