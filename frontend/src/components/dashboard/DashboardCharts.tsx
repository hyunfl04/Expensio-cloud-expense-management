import React from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type {
  CategorySlice,
  DepartmentSpendPoint,
  MonthlyTrendPoint,
} from '@/data/dashboardMockData';
import { formatCurrency, type CurrencyCode } from '@/utils/format';

function formatAxisCompact(value: number, currency: CurrencyCode): string {
  if (currency === 'USD') {
    return value >= 1000 ? `$${(value / 1000).toFixed(1)}k` : `$${value}`;
  }
  return value >= 1000000 ? `${(value / 1000000).toFixed(0)}M` : `${value}`;
}

export const SpendingTrendChart: React.FC<{
  data: MonthlyTrendPoint[];
  currency: CurrencyCode;
}> = ({ data, currency }) => {
  const dataKey = currency === 'VND' ? 'vnd' : 'usd';

  return (
    <div className="h-[260px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="expensioTrendFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#2563EB" stopOpacity={0.22} />
              <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
          <XAxis
            dataKey="month"
            tick={{ fill: '#64748B', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tickFormatter={(v) => formatAxisCompact(Number(v), currency)}
            tick={{ fill: '#64748B', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            width={52}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#FFFFFF',
              borderColor: '#E2E8F0',
              borderRadius: '10px',
              fontSize: '13px',
              color: '#172B4D',
            }}
            formatter={(val) => [formatCurrency(Number(val ?? 0), currency), 'Spending']}
          />
          <Area
            type="monotone"
            dataKey={dataKey}
            stroke="#2563EB"
            strokeWidth={2.5}
            fillOpacity={1}
            fill="url(#expensioTrendFill)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export const CategoryDonutChart: React.FC<{
  data: CategorySlice[];
  currency: CurrencyCode;
}> = ({ data, currency }) => {
  const dataKey = currency === 'VND' ? 'vnd' : 'usd';
  const total = data.reduce((acc, item) => acc + item[dataKey], 0);

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
      <div className="h-[220px] w-full sm:w-[220px] shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey={dataKey}
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={58}
              outerRadius={86}
              paddingAngle={3}
            >
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: '#FFFFFF',
                borderColor: '#E2E8F0',
                borderRadius: '10px',
                fontSize: '13px',
              }}
              formatter={(val) => formatCurrency(Number(val ?? 0), currency)}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="flex-1 space-y-2.5">
        {data.map((item) => {
          const amount = item[dataKey];
          const pct = total > 0 ? Math.round((amount / total) * 100) : 0;
          return (
            <div key={item.name} className="flex items-center justify-between gap-2 text-[13px]">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                <span className="truncate font-medium text-[#172B4D]">
                  {item.name}
                </span>
              </div>
              <div className="text-right shrink-0">
                <span className="font-semibold text-[#172B4D]">
                  {formatCurrency(amount, currency)}
                </span>
                <span className="ml-1.5 text-[12px] text-[#64748B]">
                  ({pct}%)
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const DepartmentBarChart: React.FC<{
  data: DepartmentSpendPoint[];
  currency: CurrencyCode;
}> = ({ data, currency }) => {
  const dataKey = currency === 'VND' ? 'vnd' : 'usd';

  return (
    <div className="h-[260px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
          <XAxis
            dataKey="department"
            tick={{ fill: '#64748B', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tickFormatter={(v) => formatAxisCompact(Number(v), currency)}
            tick={{ fill: '#64748B', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            width={52}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#FFFFFF',
              borderColor: '#E2E8F0',
              borderRadius: '10px',
              fontSize: '13px',
            }}
            formatter={(val) => [formatCurrency(Number(val ?? 0), currency), 'Spend']}
          />
          <Bar
            dataKey={dataKey}
            fill="#163A63"
            radius={[6, 6, 0, 0]}
            maxBarSize={42}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
