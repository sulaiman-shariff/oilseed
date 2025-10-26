'use client';

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ChartOptions
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

interface MarketTrendsChartProps {
  data: {
    [commodity: string]: Array<{
      date: string;
      price: number;
    }>;
  };
}

export default function MarketTrendsChart({ data }: MarketTrendsChartProps) {
  const commodities = Object.keys(data);
  const colors = [
    { border: 'rgb(34, 197, 94)', bg: 'rgba(34, 197, 94, 0.1)' },
    { border: 'rgb(59, 130, 246)', bg: 'rgba(59, 130, 246, 0.1)' },
    { border: 'rgb(249, 115, 22)', bg: 'rgba(249, 115, 22, 0.1)' }
  ];

  const datasets = commodities.map((commodity, idx) => ({
    label: commodity.charAt(0).toUpperCase() + commodity.slice(1),
    data: data[commodity].map(d => d.price),
    borderColor: colors[idx % colors.length].border,
    backgroundColor: colors[idx % colors.length].bg,
    tension: 0.4
  }));

  const chartData = {
    labels: data[commodities[0]]?.map(d => 
      new Date(d.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    ) || [],
    datasets
  };

  const options: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index' as const,
      intersect: false
    },
    plugins: {
      legend: {
        position: 'top' as const
      },
      title: {
        display: false
      }
    },
    scales: {
      y: {
        title: {
          display: true,
          text: 'Price (₹/quintal)'
        }
      }
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h2 className="text-xl font-semibold text-gray-900 mb-4">Market Price Trends (30 Days)</h2>
      <div className="h-80">
        <Line data={chartData} options={options} />
      </div>
    </div>
  );
}

