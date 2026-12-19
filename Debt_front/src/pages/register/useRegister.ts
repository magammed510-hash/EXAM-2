import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import { signup, saveAuth } from '../../api/requests';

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

const checkPass = (password: string) =>
  bars[Number(password.length >= 8) + Number(/[A-Z]/.test(password)) + Number(/\d/.test(password))];
export const useRegister = () =>
  useAuthForm(useNavigate(), useState(false), useForm({ resolver: zodResolver(schema) }));
const useAuthForm = (navigate, [show, setShow], { register, handleSubmit, formState, control }) =>
  authActions(
    register,
    handleSubmit,
    formState.errors,
    show,
    setShow,
    useMutation({
      mutationFn: signup,
      onSuccess: (data) => {
        saveAuth(data);
        navigate('/dashboard');
      },
    }),
    checkPass(useWatch({ control, name: 'password', defaultValue: '' })),
  );
const authActions = (register, handleSubmit, errors, show, setShow, mutation, bar) => ({
  register,
  errors,
  show,
  showPass: () => setShow(!show),
  mutation,
  onSubmit: handleSubmit((form) => mutation.mutate(form)),
  bar,
});
