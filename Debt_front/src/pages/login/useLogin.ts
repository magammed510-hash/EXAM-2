import { useAppDispatch, resetSession } from '../../store/session';
import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import { login, saveAuth } from '../../api/requests';

const schema = z.object({
  username: z.string().min(1, 'required'),
  password: z.string().min(1, 'required'),
});

export function useLogin() {
  const dispatch = useAppDispatch();
  const client = useQueryClient();
  const navigate = useNavigate();
  const [show, setShow] = useState(false);

  const { register, handleSubmit, formState } = useForm({ resolver: zodResolver(schema) });

  const mutation = useMutation({
    mutationFn: login,
    onSuccess: (data) => {
      client.removeQueries();
      dispatch(resetSession());
      saveAuth(data);
      navigate('/dashboard', { replace: true });
    },
  });

  const errors = formState.errors;

  function showPass() {
    setShow(!show);
  }

  const onSubmit = handleSubmit(function sendForm(form) {
    mutation.mutate(form);
  });

  return { register, errors, show, showPass, onSubmit, mutation };
}
