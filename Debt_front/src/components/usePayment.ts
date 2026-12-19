import { useRef, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { addPayment } from '../api/requests';

export function usePayment() {
  const [name, setName] = useState('');
  const [balance, setBalance] = useState(0);
  const debtId = useRef(null);
  const queryClient = useQueryClient();
  const dialog = useRef(null);

  const pay = useMutation({
    mutationFn: addPayment,
    onSuccess() {
      closePay();
      queryClient.invalidateQueries();
    },
  });

  function openPay(debt) {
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
  }

  function closePay() {
    dialog.current.close();
  }

  function cancelPay(event) {
    if (pay.isPending) event.preventDefault();
  }

  function savePay(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const date = new Date(form.date.value + 'T12:00:00');

    pay.mutate({
      id: debtId.current,
      amount: Number(form.amount.value),
      paid_at: date.toISOString(),
      note: form.note.value.trim(),
    });
  }
  return { name, dialog, balance, pay, openPay, closePay, cancelPay, savePay };
}
