'use client';

import { useEffect, useState, useRef } from 'react';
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

interface SensorChartProps {
  fieldId: string;
}

interface SensorReading {
  ts: number;
  moisture: number;
  temp: number;
  fieldId: string;
}

export default function SensorChart({ fieldId }: SensorChartProps) {
  const [data, setData] = useState<SensorReading[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const eventSourceRef = useRef<EventSource | null>(null);

  useEffect(() => {
    // Connect to SSE endpoint
    const eventSource = new EventSource(`/api/sensor/${fieldId}`);
    eventSourceRef.current = eventSource;

    eventSource.onopen = () => {
      setIsConnected(true);
    };

    eventSource.onmessage = (event) => {
      try {
        const reading: SensorReading = JSON.parse(event.data);
        setData((prevData) => {
          const newData = [...prevData, reading];
          // Keep only last 50 readings
          return newData.slice(-50);
        });
      } catch (error) {
        console.error('Error parsing sensor data:', error);
      }
    };

    eventSource.onerror = () => {
      setIsConnected(false);
      eventSource.close();
    };

    return () => {
      eventSource.close();
    };
  }, [fieldId]);

  const chartData = {
    labels: data.map((d) => new Date(d.ts).toLocaleTimeString()),
    datasets: [
      {
        label: 'Soil Moisture (%)',
        data: data.map((d) => d.moisture),
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        yAxisID: 'y',
        tension: 0.4
      },
      {
        label: 'Temperature (°C)',
        data: data.map((d) => d.temp),
        borderColor: 'rgb(239, 68, 68)',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        yAxisID: 'y1',
        tension: 0.4
      }
    ]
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
        type: 'linear' as const,
        display: true,
        position: 'left' as const,
        title: {
          display: true,
          text: 'Moisture (%)'
        },
        min: 0,
        max: 40
      },
      y1: {
        type: 'linear' as const,
        display: true,
        position: 'right' as const,
        title: {
          display: true,
          text: 'Temperature (°C)'
        },
        min: 15,
        max: 40,
        grid: {
          drawOnChartArea: false
        }
      }
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold text-gray-900">Real-Time Sensor Data</h2>
        <div className="flex items-center gap-2">
          <div className={`w-3 h-3 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
          <span className="text-sm text-gray-600">
            {isConnected ? 'Connected' : 'Disconnected'}
          </span>
        </div>
      </div>
      
      <div className="h-80">
        {data.length > 0 ? (
          <Line data={chartData} options={options} />
        ) : (
          <div className="h-full flex items-center justify-center text-gray-500">
            Waiting for sensor data...
          </div>
        )}
      </div>
      
      {data.length > 0 && (
        <div className="mt-4 grid grid-cols-2 gap-4 pt-4 border-t">
          <div>
            <div className="text-sm text-gray-600">Latest Moisture</div>
            <div className="text-2xl font-bold text-blue-600">
              {data[data.length - 1]?.moisture.toFixed(1)}%
            </div>
          </div>
          <div>
            <div className="text-sm text-gray-600">Latest Temperature</div>
            <div className="text-2xl font-bold text-red-600">
              {data[data.length - 1]?.temp.toFixed(1)}°C
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

