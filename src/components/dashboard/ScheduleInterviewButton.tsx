'use client';

import { useState } from 'react';
import { ScheduleInterviewModal } from '@/components/dashboard/ScheduleInterviewModal';

export function ScheduleInterviewButton({
    seekerId,
    seekerName,
    jobId,
    applicationId,
    compact = false
}: {
    seekerId: string;
    seekerName: string;
    jobId: string;
    applicationId?: string;
    compact?: boolean;
}) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <>
            <button
                onClick={() => setIsOpen(true)}
                className={`rounded-xl border border-violet-200 text-violet-700 font-medium hover:bg-violet-50 whitespace-nowrap ${compact
                        ? 'px-3 py-1.5 text-xs'
                        : 'px-3 md:px-4 py-2 md:py-2.5 text-sm'
                    }`}
            >
                {compact ? '📅 Interview' : '📅 Schedule'}
            </button>

            {isOpen && (
                <ScheduleInterviewModal
                    seekerId={seekerId}
                    seekerName={seekerName}
                    jobId={jobId}
                    applicationId={applicationId}
                    onClose={() => setIsOpen(false)}
                />
            )}
        </>
    );
}
