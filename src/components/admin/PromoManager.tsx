'use client';

import { useRef, useState, useTransition } from 'react';
import { Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { createPromo, deletePromo, setPromoActive } from '@/app/actions/admin';
import { formatDay } from '@/lib/format';
import type { PromoCode } from '@/lib/types';
import { ConfirmButton } from './ConfirmButton';
import { Badge, Empty, Field, Panel, buttonPrimary, buttonQuiet, inputClass } from './ui';

const failed = () => ({ error: 'Could not save. Please try again.' });

function PromoRow({ promo, now }: { promo: PromoCode; now: number }) {
  const [pending, startTransition] = useTransition();
  const expired = promo.expires_at !== null && Date.parse(promo.expires_at) < now;
  const usedUp = promo.max_uses !== null && promo.usage_count >= promo.max_uses;
  return (
    <li className="flex flex-wrap items-center gap-x-5 gap-y-3 py-4 first:pt-0 last:pb-0">
      <div className="min-w-[180px] flex-1">
        <p className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[16px] font-bold text-kumo-dark">{promo.code}</span>
          {!promo.active ? (
            <Badge tone="gray">Paused</Badge>
          ) : expired ? (
            <Badge tone="gray">Ended</Badge>
          ) : usedUp ? (
            <Badge tone="gray">Used up</Badge>
          ) : (
            <Badge tone="green">Active</Badge>
          )}
        </p>
        <p className="mt-0.5 text-[14px] text-kumo-dark/75">
          {promo.discount_percentage}% off, used {promo.usage_count}
          {promo.max_uses !== null ? ` of ${promo.max_uses}` : promo.usage_count === 1 ? ' time' : ' times'}
          {promo.expires_at && `, ${expired ? 'ended' : 'until'} ${formatDay(promo.expires_at)}`}
        </p>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={pending}
          className={buttonQuiet}
          onClick={() =>
            startTransition(async () => {
              const result = await setPromoActive(promo.id, !promo.active).catch(failed);
              if (result.error) toast.error(result.error);
              else toast.success(`${promo.code} is ${promo.active ? 'paused' : 'active'}.`);
            })
          }
        >
          {promo.active ? 'Pause' : 'Activate'}
        </button>
        <ConfirmButton
          title={`Delete ${promo.code}?`}
          body="Customers will no longer be able to use it. Past orders keep their discount. To stop it for a while, pause it instead."
          confirmLabel="Delete code"
          label={`Delete ${promo.code}`}
          onConfirm={async () => {
            const result = await deletePromo(promo.id).catch(failed);
            if (result.error) toast.error(result.error);
            else toast.success(`${promo.code} was deleted.`);
          }}
          className="flex h-11 w-11 items-center justify-center rounded-full text-red-700 transition-colors hover:bg-red-50"
        >
          <Trash2 size={18} />
        </ConfirmButton>
      </div>
    </li>
  );
}

export function PromoManager({ promos, now }: { promos: PromoCode[]; now: number }) {
  const form = useRef<HTMLFormElement>(null);
  const [saving, startSaving] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const create = (data: FormData) =>
    startSaving(async () => {
      setError(null);
      const limit = String(data.get('limit') ?? '').trim();
      const result = await createPromo({
        code: String(data.get('code') ?? ''),
        discount: Number(data.get('discount')),
        maxUses: limit ? Number(limit) : null,
        expiresOn: String(data.get('expires') ?? '') || null,
      }).catch(failed);
      if (result.error) {
        setError(result.error);
        return;
      }
      toast.success('Promo code created.');
      form.current?.reset();
    });

  return (
    <div className="grid items-start gap-6 lg:grid-cols-3">
      <Panel title="Codes" className="lg:col-span-2">
        {promos.length ? (
          <ul className="divide-y divide-kumo-border">
            {promos.map((promo) => (
              <PromoRow key={promo.id} promo={promo} now={now} />
            ))}
          </ul>
        ) : (
          <Empty title="No promo codes yet">
            Create one and customers can enter it in their bag at checkout.
          </Empty>
        )}
      </Panel>
      <Panel title="New code">
        <form
          ref={form}
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            create(new FormData(event.currentTarget));
          }}
          className="grid gap-5"
        >
          <Field label="Code" htmlFor="code">
            <input
              id="code"
              name="code"
              autoComplete="off"
              autoCapitalize="characters"
              placeholder="EID10"
              className={`${inputClass} font-mono uppercase`}
            />
          </Field>
          <Field label="Discount (%)" htmlFor="discount">
            <input
              id="discount"
              name="discount"
              inputMode="numeric"
              placeholder="10"
              className={inputClass}
            />
          </Field>
          <Field label="Usage limit" htmlFor="limit" hint="Leave empty for no limit.">
            <input id="limit" name="limit" inputMode="numeric" className={inputClass} />
          </Field>
          <Field label="Last day" htmlFor="expires" hint="Leave empty to keep it running.">
            <input id="expires" name="expires" type="date" className={inputClass} />
          </Field>
          {error && (
            <p role="alert" className="text-[14px] font-bold text-red-700">
              {error}
            </p>
          )}
          <button type="submit" disabled={saving} className={buttonPrimary}>
            {saving ? 'Creating…' : 'Create code'}
          </button>
        </form>
      </Panel>
    </div>
  );
}
