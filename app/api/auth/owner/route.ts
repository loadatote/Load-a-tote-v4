import { type NextRequest, NextResponse } from 'next/server';
import { isOwnerEmail } from '@/lib/owner';
import { errorMessage, errorStatus, optionalAuthenticatedUser } from '@/lib/serverAuth';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const user = await optionalAuthenticatedUser(request);
    if (!user?.email) return NextResponse.json({ isOwner: false }, { status: 401 });
    return NextResponse.json({ isOwner: isOwnerEmail(user.email), email: user.email });
  } catch (error) {
    return NextResponse.json({ isOwner: false, error: errorMessage(error) }, { status: errorStatus(error) });
  }
}
