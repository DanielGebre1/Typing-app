import React from "react";

interface StatsCardProps {
    title: string;
    value: string | number;
    subtitle?: string;
    trend?: {
        value: number;
        label: string;
        isPositive: boolean;
    };
    icon?: React.ReactNode;
}

const StatsCard: React.FC<StatsCardProps> = ({
    title,
    value,
    subtitle,
    trend,
    icon,
}) => {
    return (
        <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5 shadow-sm transition-colors hover:bg-slate-900">
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-sm font-medium text-slate-400">{title}</p>
                    <div className="mt-2 flex items-baseline gap-2">
                        <p className="text-3xl font-semibold text-slate-50">{value}</p>
                        {subtitle && <p className="text-sm text-slate-500">{subtitle}</p>}
                    </div>
                </div>
                {icon && (
                    <div className="rounded-lg bg-slate-800/50 p-2 text-slate-400">
                        {icon}
                    </div>
                )}
            </div>

            {trend && (
                <div className="mt-4 flex items-center gap-1.5 text-sm">
                    <span
                        className={`font-medium ${trend.isPositive ? "text-emerald-400" : "text-rose-400"
                            }`}
                    >
                        {trend.isPositive ? "+" : ""}
                        {trend.value.toFixed(1)}%
                    </span>
                    <span className="text-slate-500">{trend.label}</span>
                </div>
            )}
        </div>
    );
};

export default StatsCard;
