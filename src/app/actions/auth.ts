'use server';

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { signIn, signOut } from '@/lib/auth';

export async function login(formData: FormData): Promise<{ error?: string }> {
  const email = String(formData.get('email') ?? '');
  const password = String(formData.get('password') ?? '');
  if (!email || !password) return { error: 'Please enter your email and password.' };
  const ip = (await headers()).get('x-forwarded-for')?.split(',')[0].trim() || 'local';
  const result = await signIn(email, password, ip);
  if (result.error) return result;
  redirect('/admin');
}

export async function logout() {
  await signOut();
  redirect('/login');
}
