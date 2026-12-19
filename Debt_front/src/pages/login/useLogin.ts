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

export const useLogin = () =>
  useAuthForm(useNavigate(), useState(false), useForm({ resolver: zodResolver(schema) }));
const useAuthForm = (navigate, [show, setShow], { register, handleSubmit, formState }) =>
  authActions(
    register,
    handleSubmit,
    formState.errors,
    show,
    setShow,
    useMutation({
      mutationFn: login,
      onSuccess: (data) => {
        saveAuth(data);
        navigate('/dashboard');
      },
    }),
  );
const authActions = (register, handleSubmit, errors, show, setShow, mutation) => ({
  register,
  errors,
  show,
  showPass: () => setShow(!show),
  mutation,
  onSubmit: handleSubmit((form) => mutation.mutate(form)),
});
