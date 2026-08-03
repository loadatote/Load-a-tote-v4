import type { User } from '@supabase/supabase-js';
import type { NextRequest } from 'next/server';
import { isOwnerEmail } from './owner';
import { getSupabaseServerClient, isSupabaseServerConfigured } from './supabaseServer';

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

export function badRequest(message: string): never {
  throw new ApiError(400, message);
}

export function notFound(message: string): never {
  throw new ApiError(404, message);
}

export function serviceUnavailable(message: string): never {
  throw new ApiError(503, message);
}

export function bearerToken(req: NextRequest): string | null {
  const header = req.headers.get('authorization');
  if (!header?.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  return token || null;
}

export async function optionalAuthenticatedUser(req: NextRequest): Promise<User | null> {
  const token = bearerToken(req);
  if (!token) return null;
  if (!isSupabaseServerConfigured()) serviceUnavailable('Supabase server settings are missing.');

  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user) return null;
  return data.user;
}

export async function requireOwner(req: NextRequest): Promise<User> {
  if (!isSupabaseServerConfigured()) serviceUnavailable('Supabase server settings are missing.');
  const user = await optionalAuthenticatedUser(req);
  if (!user?.email) throw new ApiError(401, 'Please log in with the owner account.');
  if (!isOwnerEmail(user.email)) throw new ApiError(403, 'Owner access only.');
  return user;
}

export function errorStatus(error: unknown): number {
  return error instanceof ApiError ? error.status : 500;
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Unexpected server error.';
}
