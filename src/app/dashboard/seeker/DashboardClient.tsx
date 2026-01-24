'use client';

import { ChartContainer, DonutChart } from '@/components/dashboard/DashboardCharts';

interface SeekerDashboardClientProps {
    applicationStatusData: { name: string; value: number }[];
    profileCompletion: number;
}

export default function SeekerDashboardClient({
    applicationStatusData,
    profileCompletion
}: SeekerDashboardClientProps) {
    const hasApplications = applicationStatusData.length > 0;

    return (
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h2 className="font-semibold text-slate-900 mb-4">Application Status</h2>
            {hasApplications ? (
                <DonutChart data={applicationStatusData} height={200} showLegend={true} />
            ) : (
                <div className="h-[200px] flex flex-col items-center justify-center text-slate-400">
                    <span className="text-4xl mb-2">📊</span>
                    <p>No applications yet</p>
                    <p className="text-sm">Your application stats will appear here</p>
                </div>
            )}
        </div>
    );
}
