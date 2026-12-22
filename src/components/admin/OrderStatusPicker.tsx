'use client';

import { useOptimistic, useTransition } from 'react';
import { toast } from 'sonner';
import { updateOrderStatus } from '@/app/actions/admin';
import { ORDER_STATUSES, type OrderStatus } from '@/lib/types';

export function OrderStatusPicker({ id, status }: { id: string; status: OrderStatus }) {
  const [current, setCurrent] = useOptimistic(status);
  const [pending, startTransition] = useTransition();
  const change = (next: OrderStatus) =>
    startTransition(async () => {
      setCurrent(next);
      const result = await updateOrderStatus(id, next).catch(() => ({
        error: 'Could not save. Please try again.',
      }));
      if (result.error) toast.error(result.error);
      else toast.success(`Order marked as ${next}.`);
    });
  return (
    <fieldset disabled={pending}>
      <legend className="sr-only">Order status</legend>
      <div className="flex flex-col gap-1">
        {ORDER_STATUSES.map((option) => (
          <label
            key={option}
            className={`flex cursor-pointer items-center gap-3 rounded-[14px] px-3 py-2.5 capitalize ${option === current ? 'bg-kumo-offwhite font-bold text-kumo-dark' : 'text-kumo-dark/80 hover:bg-kumo-offwhite'}`}
          >
            <input
              type="radio"
              name="status"
              value={option}
              checked={option === current}
              onChange={() => change(option)}
              className="h-[18px] w-[18px] accent-kumo-terracotta"
            />
            {option}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
