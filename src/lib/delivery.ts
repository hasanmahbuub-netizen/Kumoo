export const DELIVERY_ZONES = {
  inside: { label: 'Inside Dhaka', fee: 70, eta: '3-4 days', etaDaysMin: 3, etaDaysMax: 4 },
  outside: { label: 'Outside Dhaka', fee: 120, eta: '5-7 days', etaDaysMin: 5, etaDaysMax: 7 },
} as const;
