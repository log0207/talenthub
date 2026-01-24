import { NextRequest, NextResponse } from 'next/server';
import { getMessages } from '@/app/dashboard/messages/actions';

export async function GET(request: NextRequest) {
    const searchParams = request.nextUrl.searchParams;
    const partnerId = searchParams.get('partnerId');

    if (!partnerId) {
        return NextResponse.json({ error: 'Partner ID required' }, { status: 400 });
    }

    const messages = await getMessages(partnerId);
    return NextResponse.json(messages);
}
