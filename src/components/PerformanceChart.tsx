import React from "react";
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Legend,
} from "recharts";
import type { TestResult } from "../api/results.api";

interface PerformanceChartProps {
    data: TestResult[];
}

const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
    });
};

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        return (
            <div className="rounded-lg border border-slate-700 bg-slate-900/95 p-4 shadow-xl backdrop-blur-md">
                <p className="mb-2 text-sm text-slate-300 font-medium">{label}</p>
                {payload.map((entry: any) => (
                    <div key={entry.name} className="flex items-center justify-between gap-4 text-sm mt-1">
                        <span style={{ color: entry.color }}>{entry.name}:</span>
                        <span className="font-semibold text-slate-100">
                            {entry.value}
                            {entry.name === "Accuracy" ? "%" : ""}
                        </span>
                    </div>
                ))}
            </div>
        );
    }

    return null;
};

const PerformanceChart: React.FC<PerformanceChartProps> = ({ data }) => {
    if (!data || data.length === 0) {
        return (
            <div className="flex h-64 w-full items-center justify-center rounded-xl border border-slate-800 bg-slate-900/30 text-slate-500">
                No performance data available yet.
            </div>
        );
    }

    // Ensure data is sorted oldest to newest for the chart timeline
    const chartData = [...data]
        .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
        .map((item) => ({
            ...item,
            formattedDate: formatDate(item.createdAt),
        }));

    return (
        <div className="h-80 w-full rounded-xl border border-slate-800 bg-slate-900/50 p-4 sm:p-6">
            <ResponsiveContainer width="100%" height="100%">
                <LineChart
                    data={chartData}
                    margin={{
                        top: 5,
                        right: 10,
                        left: -20,
                        bottom: 5,
                    }}
                >
                    <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="#334155"
                        vertical={false}
                    />
                    <XAxis
                        dataKey="formattedDate"
                        stroke="#64748B"
                        tick={{ fill: "#64748B", fontSize: 12 }}
                        tickMargin={10}
                        minTickGap={20}
                    />
                    <YAxis
                        yAxisId="left"
                        stroke="#64748B"
                        tick={{ fill: "#64748B", fontSize: 12 }}
                        tickMargin={10}
                    />
                    <YAxis
                        yAxisId="right"
                        orientation="right"
                        domain={[0, 100]}
                        stroke="#64748B"
                        tick={{ fill: "#64748B", fontSize: 12 }}
                        tickMargin={10}
                    />
                    <Tooltip content={<CustomTooltip />} cursor={{ stroke: "#475569", strokeWidth: 1 }} />
                    <Legend wrapperStyle={{ paddingTop: "10px", fontSize: "12px", color: "#94A3B8" }} />
                    <Line
                        yAxisId="left"
                        type="monotone"
                        dataKey="wpm"
                        name="WPM"
                        stroke="#10B981"
                        strokeWidth={3}
                        dot={{ r: 4, fill: "#10B981", strokeWidth: 0 }}
                        activeDot={{ r: 6, stroke: "#10B981", strokeWidth: 2, fill: "#0ea5e9" }}
                        animationDuration={1500}
                    />
                    <Line
                        yAxisId="right"
                        type="monotone"
                        dataKey="accuracy"
                        name="Accuracy"
                        stroke="#38BDF8"
                        strokeWidth={3}
                        dot={{ r: 4, fill: "#38BDF8", strokeWidth: 0 }}
                        activeDot={{ r: 6 }}
                        animationDuration={1500}
                    />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
};

export default PerformanceChart;
