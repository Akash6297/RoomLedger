import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Filler } from 'chart.js';
import { Line } from 'react-chartjs-2';
import { useTheme } from '../../hooks/useTheme';
import { getChartTheme } from '../../constants/chartTheme';
import { formatCurrency } from '../../utils/formatCurrency';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Filler);

export default function TrendChart({ labels, values, currency = 'INR' }) {
  const { theme: mode } = useTheme();
  const theme = getChartTheme(mode === 'dark');

  if (!labels || labels.length === 0) {
    return <p className="py-10 text-center text-sm text-slate-400">Not enough data yet</p>;
  }

  const chartData = {
    labels,
    datasets: [
      {
        data: values,
        borderColor: theme.sequential,
        backgroundColor: `${theme.sequential}22`,
        pointBackgroundColor: theme.sequential,
        pointRadius: labels.length > 20 ? 0 : 3,
        borderWidth: 2,
        fill: true,
        tension: 0.35,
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
      x: { grid: { display: false }, ticks: { color: theme.textColor, font: { size: 11 }, maxRotation: 0 } },
      y: { grid: { color: theme.gridColor }, ticks: { color: theme.textColor, font: { size: 11 } } },
    },
  };

  return (
    <div className="h-72">
      <Line data={chartData} options={options} />
    </div>
  );
}
