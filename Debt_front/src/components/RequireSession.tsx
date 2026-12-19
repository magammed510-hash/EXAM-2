import { useEffect, useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { logout } from '../api/requests';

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
  const [validAtStart] = useState(() => expiry > Date.now() && Boolean(localStorage.getItem('user')));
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

  if (!validAtStart) return null;
  return <Outlet />;
}
