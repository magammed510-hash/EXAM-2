import { useRef, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { addPayment } from '../api/requests';

export const usePayment = () =>
  usePaymentForm(useState(''), useState(0), useRef(null), useQueryClient(), useRef(null));
const usePaymentForm = (name, balance, debtId, client, dialog) =>
  paymentActions(
    name,
    balance,
    debtId,
    dialog,
    useMutation({
      mutationFn: addPayment,
      onSuccess() {
        dialog.current.close();
        client.invalidateQueries();
      },
    }),
  );
const paymentActions = ([name, setName], [balance, setBalance], debtId, dialog, pay) => ({
  name,
  balance,
  dialog,
  pay,
  openPay(debt) {
    debtId.current = debt.id;
    setName(debt.contact_name);
    const left = Number((debt.amount - debt.paid).toFixed(2));
    setBalance(left);
    pay.reset();
    const form = dialog.current.querySelector('form');
    form.reset();
    form.amount.value = left;
    form.date.value = new Date().toLocaleDateString('sv-SE');
    dialog.current.showModal();
  },

  closePay() {
    dialog.current.close();
  },

  cancelPay(event) {
    if (pay.isPending) event.preventDefault();
  },

  savePay(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const date = new Date(form.date.value + 'T12:00:00');

    pay.mutate({
      id: debtId.current,
      amount: Number(form.amount.value),
      paid_at: date.toISOString(),
      note: form.note.value.trim(),
    });
  },
});
