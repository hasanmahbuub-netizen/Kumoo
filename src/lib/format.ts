export const taka = (amount: number) => `৳${amount.toLocaleString('en-US')}`;

const dhaka = { timeZone: 'Asia/Dhaka' } as const;
const dayFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  ...dhaka,
});
const timeFormat = new Intl.DateTimeFormat('en-GB', {
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
  ...dhaka,
});

export const formatDay = (iso: string) => dayFormat.format(new Date(iso));
export const formatDateTime = (iso: string) => `${formatDay(iso)}, ${timeFormat.format(new Date(iso))}`;

export const orderNumber = (id: string) => `#${id.slice(0, 8).toUpperCase()}`;
