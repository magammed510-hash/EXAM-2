import { useAppDispatch, resetSession } from '../../store/session';
import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import { signup, logout } from '../../api/requests';

const schema = z.object({
  business_name: z.string().min(1, 'required'),
  username: z.string().min(1, 'required'),
  email: z.string().email('badEmail'),
  password: z.string().min(6, 'minPassword'),
});

const bars = [
  { label: 'Weak', color: '#ef4444', width: '25%' },
  { label: 'Fair', color: '#f59e0b', width: '50%' },
  { label: 'Good', color: '#22a06b', width: '75%' },
  { label: 'Strong', color: '#15803d', width: '100%' },
];

function checkPass(password: string) {
  let points = 0;
  if (password.length >= 8) points++;
  if (/[A-Z]/.test(password)) points++;
  if (/\d/.test(password)) points++;
  return bars[points];
}

export function useRegister() {
  const dispatch = useAppDispatch();
  const client = useQueryClient();
  const navigate = useNavigate();
  const [show, setShow] = useState(false);

  const { register, handleSubmit, control, formState } = useForm({ resolver: zodResolver(schema) });

  const mutation = useMutation({
    mutationFn: signup,
    onSuccess: () => {
      client.removeQueries();
      dispatch(resetSession());
      logout();
      navigate('/login', { replace: true });
    },
  });

  const errors = formState.errors;
  const password = useWatch({ control, name: 'password', defaultValue: '' });
  const bar = checkPass(password);
  function showPass() {
    setShow(!show);
  }

  const onSubmit = handleSubmit(function sendForm(form) {
    mutation.mutate(form);
  });

  return { register, errors, show, showPass, onSubmit, mutation, bar };
}
