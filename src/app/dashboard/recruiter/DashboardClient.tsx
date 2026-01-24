'use client';

import { ChartContainer, DonutChart, SimpleLineChart } from '@/components/dashboard/DashboardCharts';

interface RecruiterDashboardClientProps {
    applicationStatusData: { name: string; value: number }[];
    monthlyData: { name: string; value: number }[];
}

export default function RecruiterDashboardClient({
    applicationStatusData,
    monthlyData
}: RecruiterDashboardClientProps) {
    const hasData = applicationStatusData.length > 0 || monthlyData.some(d => d.value > 0);

    if (!hasData) {
        return (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
                <div className="text-4xl mb-3">📊</div>
                <h3 className="font-semibold text-slate-900">No data yet</h3>
                <p className="text-slate-500 text-sm mt-1">
                    Charts will appear here once you start receiving applications
                </p>
            </div>
        );
    }

    return (
        <div className="grid md:grid-cols-2 gap-6">
            <ChartContainer
                title="Application Status"
                subtitle="Current distribution of applications"
            >
                {applicationStatusData.length > 0 ? (
                    <DonutChart data={applicationStatusData} height={220} />
                ) : (
                    <div className="h-[220px] flex items-center justify-center text-slate-400">
                        No applications yet
                    </div>
                )}
            </ChartContainer>

            <ChartContainer
                title="Applications Trend"
                subtitle="Monthly applications received"
            >
                <SimpleLineChart data={monthlyData} color="#8b5cf6" height={220} />
            </ChartContainer>
        </div>
    );
}
