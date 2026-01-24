import { NextResponse } from 'next/server';
import { getConversations } from '@/app/dashboard/messages/actions';

export async function GET() {
    const conversations = await getConversations();
    return NextResponse.json(conversations);
}
