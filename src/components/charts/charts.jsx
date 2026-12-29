import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { inr, inrCompact, number } from "@/lib/format";

const AXIS = {
  tickLine: false,
  axisLine: false,
  tick: { fill: "var(--muted-foreground)", fontSize: 12 },
};
const DONUT_COLORS = ["var(--chart-1)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];
const MARGIN = { top: 8, right: 8, bottom: 0, left: 0 };
const CURSOR = { fill: "var(--muted)", opacity: 0.6 };
export const FINANCE_SERIES = [
  { key: "income", label: "Income", color: "var(--chart-1)" },
  { key: "expenses", label: "Expenses", color: "var(--chart-2)" },
];
export const VOLUME_SERIES = [
  { key: "Deposit", label: "Deposit", color: "var(--chart-1)" },
  { key: "Withdrawal", label: "Withdrawal", color: "var(--chart-3)" },
  { key: "Transfer", label: "Transfer", color: "var(--chart-4)" },
  { key: "Payment", label: "Payment", color: "var(--chart-5)" },
];

function ChartTooltip({ active, payload, label, format }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="min-w-36 rounded-lg border bg-popover p-3 text-xs text-popover-foreground shadow-lg">
      {label && <p className="mb-2 font-semibold">{label}</p>}
      {payload.map((item) => (
        <p key={item.name} className="flex items-center gap-2 py-0.5">
          <span
            className="size-2 rounded-full"
            style={{ background: item.payload.fill ?? item.color }}
          />
          <span className="text-muted-foreground">{item.name}</span>
          <span className="tabular ml-auto pl-4 font-semibold">{format(item.value)}</span>
        </p>
      ))}
    </div>
  );
}

const legendText = (value) => <span className="text-xs text-muted-foreground">{value}</span>;

export function MonthlyBars({ data, series, money = false, stacked = false, height = 280 }) {
  return (
    <div className="px-2 pt-4 pb-4 md:px-4" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={MARGIN} barGap={3} barCategoryGap="28%">
          <CartesianGrid vertical={false} stroke="var(--border)" />
          <XAxis dataKey="label" {...AXIS} minTickGap={4} />
          <YAxis {...AXIS} width={money ? 52 : 40} tickFormatter={money ? inrCompact : number} />
          <Tooltip cursor={CURSOR} content={<ChartTooltip format={money ? inr : number} />} />
          {series.length > 1 && <Legend iconType="circle" iconSize={8} formatter={legendText} />}
          {series.map(({ key, label, color }, index) => (
            <Bar
              key={key}
              dataKey={key}
              name={label}
              fill={color}
              stackId={stacked ? "all" : undefined}
              radius={stacked && index < series.length - 1 ? 0 : [4, 4, 0, 0]}
              maxBarSize={36}
              isAnimationActive={false}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function GrowthLine({ data, height = 280 }) {
  return (
    <div className="px-2 pt-4 pb-4 md:px-4" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={MARGIN}>
          <CartesianGrid vertical={false} stroke="var(--border)" />
          <XAxis dataKey="label" {...AXIS} minTickGap={4} />
          <YAxis
            {...AXIS}
            width={48}
            tickFormatter={number}
            domain={["dataMin - 20", "dataMax + 20"]}
          />
          <Tooltip content={<ChartTooltip format={number} />} />
          <Area
            type="monotone"
            dataKey="customers"
            name="Customers"
            stroke="var(--chart-1)"
            strokeWidth={2.5}
            fill="var(--chart-1)"
            fillOpacity={0.08}
            dot={data.length === 1}
            activeDot={{ r: 5 }}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function DonutChart({ data, centerLabel }) {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  return (
    <div className="flex flex-col items-center gap-5 p-5 sm:flex-row sm:justify-center">
      <div className="relative size-44 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius="70%"
              outerRadius="100%"
              paddingAngle={2}
              stroke="none"
              startAngle={90}
              endAngle={-270}
              isAnimationActive={false}
            >
              {data.map((item, index) => (
                <Cell key={item.name} fill={DONUT_COLORS[index]} />
              ))}
            </Pie>
            <Tooltip content={<ChartTooltip format={number} />} wrapperStyle={{ zIndex: 10 }} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="tabular text-2xl font-semibold tracking-tight">{number(total)}</span>
          <span className="text-xs text-muted-foreground">{centerLabel}</span>
        </div>
      </div>
      <ul className="w-full max-w-60 space-y-3">
        {data.map((item, index) => (
          <li
            key={item.name}
            className="grid grid-cols-[0.625rem_1fr_auto] items-center gap-2.5 text-sm"
          >
            <span className="size-2.5 rounded-full" style={{ background: DONUT_COLORS[index] }} />
            <span>{item.name}</span>
            <span className="tabular font-semibold">
              {total ? Math.round((item.value / total) * 100) : 0}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
