'use client';

import {
    BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    Legend, AreaChart, Area
} from 'recharts';

const COLORS = ['#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#ec4899'];
const GRADIENT_COLORS = {
    purple: { start: '#8b5cf6', end: '#a78bfa' },
    cyan: { start: '#06b6d4', end: '#22d3ee' },
    green: { start: '#10b981', end: '#34d399' },
    amber: { start: '#f59e0b', end: '#fbbf24' },
};

interface ChartContainerProps {
    title: string;
    subtitle?: string;
    children: React.ReactNode;
    className?: string;
}

export function ChartContainer({ title, subtitle, children, className = '' }: ChartContainerProps) {
    return (
        <div className={`bg-white rounded-2xl border border-slate-200 p-6 ${className}`}>
            <div className="mb-4">
                <h3 className="font-semibold text-slate-900">{title}</h3>
                {subtitle && <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>}
            </div>
            {children}
        </div>
    );
}

interface SimpleBarChartProps {
    data: { name: string; value: number }[];
    color?: string;
    height?: number;
}

export function SimpleBarChart({ data, color = '#8b5cf6', height = 200 }: SimpleBarChartProps) {
    return (
        <ResponsiveContainer width="100%" height={height}>
            <BarChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={{ stroke: '#e2e8f0' }} />
                <YAxis tick={{ fill: '#64748b', fontSize: 12 }} axisLine={{ stroke: '#e2e8f0' }} />
                <Tooltip
                    contentStyle={{
                        backgroundColor: '#1e293b',
                        border: 'none',
                        borderRadius: '8px',
                        color: '#fff'
                    }}
                />
                <Bar dataKey="value" fill={color} radius={[4, 4, 0, 0]} />
            </BarChart>
        </ResponsiveContainer>
    );
}

interface SimpleLineChartProps {
    data: { name: string; value: number }[];
    color?: string;
    height?: number;
}

export function SimpleLineChart({ data, color = '#8b5cf6', height = 200 }: SimpleLineChartProps) {
    return (
        <ResponsiveContainer width="100%" height={height}>
            <AreaChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <defs>
                    <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={color} stopOpacity={0.3} />
                        <stop offset="95%" stopColor={color} stopOpacity={0} />
                    </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={{ stroke: '#e2e8f0' }} />
                <YAxis tick={{ fill: '#64748b', fontSize: 12 }} axisLine={{ stroke: '#e2e8f0' }} />
                <Tooltip
                    contentStyle={{
                        backgroundColor: '#1e293b',
                        border: 'none',
                        borderRadius: '8px',
                        color: '#fff'
                    }}
                />
                <Area type="monotone" dataKey="value" stroke={color} fillOpacity={1} fill="url(#colorValue)" strokeWidth={2} />
            </AreaChart>
        </ResponsiveContainer>
    );
}

interface DonutChartProps {
    data: { name: string; value: number }[];
    height?: number;
    showLegend?: boolean;
}

export function DonutChart({ data, height = 200, showLegend = true }: DonutChartProps) {
    const total = data.reduce((sum, item) => sum + item.value, 0);

    return (
        <ResponsiveContainer width="100%" height={height}>
            <PieChart>
                <Pie
                    data={data}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={70}
                    paddingAngle={3}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
                    labelLine={false}
                >
                    {data.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                </Pie>
                <Tooltip
                    contentStyle={{
                        backgroundColor: '#1e293b',
                        border: 'none',
                        borderRadius: '8px',
                        color: '#fff'
                    }}
                />
                {showLegend && <Legend />}
            </PieChart>
        </ResponsiveContainer>
    );
}

interface StatCardProps {
    icon: string;
    label: string;
    value: string | number;
    trend?: { value: number; isPositive: boolean };
    color?: 'purple' | 'cyan' | 'green' | 'amber';
}

export function StatCard({ icon, label, value, trend, color = 'purple' }: StatCardProps) {
    const gradients = {
        purple: 'from-violet-500 to-purple-600',
        cyan: 'from-cyan-500 to-blue-600',
        green: 'from-emerald-500 to-green-600',
        amber: 'from-amber-500 to-orange-600',
    };

    return (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-lg transition-all">
            <div className="flex items-start justify-between">
                <div className={`h-10 w-10 rounded-xl bg-gradient-to-br ${gradients[color]} flex items-center justify-center text-white text-lg`}>
                    {icon}
                </div>
                {trend && (
                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${trend.isPositive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                        }`}>
                        {trend.isPositive ? '↑' : '↓'} {Math.abs(trend.value)}%
                    </span>
                )}
            </div>
            <p className="text-2xl font-bold text-slate-900 mt-3">{value}</p>
            <p className="text-sm text-slate-500 mt-0.5">{label}</p>
        </div>
    );
}

interface ProgressBarProps {
    label: string;
    current: number;
    max: number;
    color?: string;
}

export function ProgressBar({ label, current, max, color = '#8b5cf6' }: ProgressBarProps) {
    const percentage = max > 0 ? Math.min((current / max) * 100, 100) : 0;

    return (
        <div className="space-y-2">
            <div className="flex justify-between text-sm">
                <span className="text-slate-600">{label}</span>
                <span className="font-medium text-slate-900">{current}/{max === -1 ? '∞' : max}</span>
            </div>
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${percentage}%`, backgroundColor: color }}
                />
            </div>
        </div>
    );
}
