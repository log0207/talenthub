'use client';

import { updateApplicationStatus } from '@/app/dashboard/recruiter/applications/actions';
import { useState } from 'react';

export function ApplicationStatusSelect({
    applicationId,
    currentStatus,
    jobId
}: {
    applicationId: string;
    currentStatus: string;
    jobId: string;
}) {
    const [status, setStatus] = useState(currentStatus);
    const [isLoading, setIsLoading] = useState(false);

    async function handleChange(newStatus: string) {
        setIsLoading(true);
        setStatus(newStatus);

        await updateApplicationStatus(
            applicationId,
            newStatus as any,
            jobId
        );

        setIsLoading(false);
    }

    const getStatusColor = (s: string) => {
        switch (s) {
            case 'pending': return 'bg-amber-100 text-amber-700';
            case 'reviewed': return 'bg-blue-100 text-blue-700';
            case 'shortlisted': return 'bg-green-100 text-green-700';
            case 'rejected': return 'bg-red-100 text-red-700';
            case 'hired': return 'bg-emerald-100 text-emerald-700';
            default: return 'bg-slate-100 text-slate-700';
        }
    };

    return (
        <select
            value={status}
            onChange={(e) => handleChange(e.target.value)}
            disabled={isLoading}
            className={`px-3 py-1.5 rounded-full text-xs font-medium border-none focus:ring-2 focus:ring-violet-500 cursor-pointer ${getStatusColor(status)}`}
        >
            <option value="pending">Pending</option>
            <option value="reviewed">Reviewed</option>
            <option value="shortlisted">Shortlisted</option>
            <option value="rejected">Rejected</option>
            <option value="hired">Hired</option>
        </select>
    );
}
