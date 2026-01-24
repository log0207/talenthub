'use client';

import { ChartContainer, DonutChart, SimpleLineChart, SimpleBarChart } from '@/components/dashboard/DashboardCharts';

interface AdminDashboardClientProps {
    userDistributionData: { name: string; value: number }[];
    subscriptionData: { name: string; value: number }[];
    monthlyGrowthData: { name: string; value: number }[];
}

export default function AdminDashboardClient({
    userDistributionData,
    subscriptionData,
    monthlyGrowthData
}: AdminDashboardClientProps) {
    return (
        <div className="grid md:grid-cols-3 gap-6">
            <ChartContainer
                title="User Distribution"
                subtitle="Candidates vs Recruiters"
            >
                <DonutChart data={userDistributionData} height={200} showLegend={true} />
            </ChartContainer>

            <ChartContainer
                title="Subscription Status"
                subtitle="Free vs Paid users"
            >
                <DonutChart data={subscriptionData} height={200} showLegend={true} />
            </ChartContainer>

            <ChartContainer
                title="User Growth"
                subtitle="Monthly trend"
            >
                <SimpleLineChart data={monthlyGrowthData} color="#3B82F6" height={200} />
            </ChartContainer>
        </div>
    );
}
