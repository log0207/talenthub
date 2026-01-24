'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function StartInstantMeetingButton() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);

    const startMeeting = () => {
        setIsLoading(true);
        const roomId = `instant_${Date.now()}`;
        router.push(`/dashboard/meet/${roomId}`);
    };

    return (
        <button
            onClick={startMeeting}
            disabled={isLoading}
            className="px-4 py-2.5 rounded-xl border border-violet-200 text-violet-600 font-medium hover:bg-violet-50 flex items-center gap-2"
        >
            {isLoading ? 'Starting...' : '📹 Instant Call'}
        </button>
    );
}
