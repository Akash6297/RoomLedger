import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip } from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { useTheme } from '../../hooks/useTheme';
import { getChartTheme } from '../../constants/chartTheme';
import { formatCurrency } from '../../utils/formatCurrency';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip);

export default function MemberComparisonChart({ data, currency = 'INR' }) {
  const { theme: mode } = useTheme();
  const theme = getChartTheme(mode === 'dark');

  if (!data || data.length === 0) {
    return <p className="py-10 text-center text-sm text-slate-400">No members yet</p>;
  }

  const chartData = {
    labels: data.map((d) => d.name),
    datasets: [
      {
        data: data.map((d) => d.total),
        backgroundColor: data.map((_, i) => theme.categorical[i % theme.categorical.length]),
        borderRadius: 6,
        maxBarThickness: 42,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: { callbacks: { label: (ctx) => formatCurrency(ctx.parsed.y, currency) } },
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: theme.textColor, font: { size: 11 } } },
      y: { grid: { color: theme.gridColor }, ticks: { color: theme.textColor, font: { size: 11 } } },
    },
  };

  return (
    <div className="h-72">
      <Bar data={chartData} options={options} />
    </div>
  );
}
