import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Pie } from 'react-chartjs-2';
import { useTheme } from '../../hooks/useTheme';
import { getChartTheme } from '../../constants/chartTheme';
import { formatCurrency } from '../../utils/formatCurrency';

ChartJS.register(ArcElement, Tooltip, Legend);

export default function PieChartCard({ data, currency = 'INR' }) {
  const { theme: mode } = useTheme();
  const theme = getChartTheme(mode === 'dark');

  if (!data || data.length === 0) {
    return <p className="py-10 text-center text-sm text-slate-400">No category data yet</p>;
  }

  const chartData = {
    labels: data.map((d) => d.category || 'Other'),
    datasets: [
      {
        data: data.map((d) => d.total),
        backgroundColor: theme.categorical,
        borderColor: theme.surface,
        borderWidth: 2,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: { color: theme.textColor, boxWidth: 10, boxHeight: 10, padding: 14, font: { size: 12 } },
      },
      tooltip: {
        callbacks: {
          label: (ctx) => `${ctx.label}: ${formatCurrency(ctx.parsed, currency)}`,
        },
      },
    },
  };

  return (
    <div className="h-72">
      <Pie data={chartData} options={options} />
    </div>
  );
}
