import React, { useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar, Line, Pie, Scatter } from 'react-chartjs-2';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

// Aggregation Helper (Frontend on-the-fly calculation)
const aggregateClientData = (data, xCol, yCol) => {
  if (!data || data.length === 0) return [];

  const groups = {};

  data.forEach((row) => {
    const xVal = row[xCol] !== null && row[xCol] !== undefined ? String(row[xCol]) : 'Unknown';
    let yVal = parseFloat(row[yCol]);
    if (isNaN(yVal)) {
      yVal = 0;
    }

    if (!groups[xVal]) {
      groups[xVal] = { values: [], count: 0 };
    }
    groups[xVal].values.push(yVal);
    groups[xVal].count += 1;
  });

  return Object.keys(groups).map((key) => {
    const vals = groups[key].values;
    // Default to sum aggregation for groupings
    const computedY = vals.reduce((sum, v) => sum + v, 0);

    return {
      label: key,
      value: Math.round(computedY * 100) / 100,
    };
  });
};

const ChartRenderer2D = ({ data, xAxis, yAxis, chartType }) => {
  const aggregated = useMemo(() => {
    return aggregateClientData(data, xAxis, yAxis);
  }, [data, xAxis, yAxis]);

  const labels = aggregated.map((item) => item.label);
  const values = aggregated.map((item) => item.value);

  // Palette generator for charts
  const colors2D = [
    'rgba(99, 102, 241, 0.75)',  // Indigo
    'rgba(16, 185, 129, 0.75)',  // Emerald
    'rgba(59, 130, 246, 0.75)',  // Blue
    'rgba(245, 158, 11, 0.75)',  // Amber
    'rgba(236, 72, 153, 0.75)',  // Pink
    'rgba(139, 92, 246, 0.75)',  // Violet
    'rgba(20, 184, 166, 0.75)',  // Teal
    'rgba(244, 63, 94, 0.75)',   // Rose
  ];

  const borderColors2D = [
    'rgba(99, 102, 241, 1)',
    'rgba(16, 185, 129, 1)',
    'rgba(59, 130, 246, 1)',
    'rgba(245, 158, 11, 1)',
    'rgba(236, 72, 153, 1)',
    'rgba(139, 92, 246, 1)',
    'rgba(20, 184, 166, 1)',
    'rgba(244, 63, 94, 1)',
  ];

  // Global styling configurations
  const baseOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: '#cbd5e1', // Slate 300
          font: { family: 'Outfit, Inter' },
        },
      },
      tooltip: {
        padding: 12,
        backgroundColor: 'rgba(15, 23, 42, 0.95)', // Slate 900
        titleColor: '#fff',
        bodyColor: '#cbd5e1',
        borderColor: 'rgba(255, 255, 255, 0.08)',
        borderWidth: 1,
        titleFont: { family: 'Outfit, Inter', weight: 'bold' },
        bodyFont: { family: 'Outfit, Inter' },
      },
    },
    scales: {
      x: {
        grid: { color: 'rgba(255, 255, 255, 0.04)' },
        ticks: {
          color: '#94a3b8', // Slate 400
          font: { family: 'Outfit, Inter', size: 10 },
        },
      },
      y: {
        grid: { color: 'rgba(255, 255, 255, 0.04)' },
        ticks: {
          color: '#94a3b8',
          font: { family: 'Outfit, Inter', size: 10 },
        },
      },
    },
  };

  const chartData = {
    labels,
    datasets: [
      {
        label: `${yAxis} per ${xAxis}`,
        data: values,
        backgroundColor: chartType === 'pie' ? colors2D : colors2D[0],
        borderColor: chartType === 'pie' ? borderColors2D : borderColors2D[0],
        borderWidth: 1.5,
        borderRadius: chartType === 'bar' ? 6 : 0,
        fill: chartType === 'line' ? { target: 'origin', above: 'rgba(99, 102, 241, 0.1)' } : false,
        tension: 0.35,
      },
    ],
  };

  // Render scatter chart specific structure
  if (chartType === 'scatter') {
    const scatterPoints = data
      .map((row) => {
        const xVal = parseFloat(row[xAxis]);
        const yVal = parseFloat(row[yAxis]);
        return { x: xVal, y: yVal };
      })
      .filter((pt) => !isNaN(pt.x) && !isNaN(pt.y));

    const scatterData = {
      datasets: [
        {
          label: `${yAxis} vs ${xAxis}`,
          data: scatterPoints,
          backgroundColor: 'rgba(16, 185, 129, 0.75)',
          borderColor: 'rgba(16, 185, 129, 1)',
          pointRadius: 6,
          pointHoverRadius: 8,
        },
      ],
    };

    const scatterOptions = {
      ...baseOptions,
      scales: {
        x: {
          ...baseOptions.scales.x,
          type: 'linear',
          position: 'bottom',
          title: {
            display: true,
            text: xAxis,
            color: '#cbd5e1',
          },
        },
        y: {
          ...baseOptions.scales.y,
          title: {
            display: true,
            text: yAxis,
            color: '#cbd5e1',
          },
        },
      },
    };

    return (
      <div className="w-full h-[400px]">
        <Scatter data={scatterData} options={scatterOptions} />
      </div>
    );
  }

  // Render pie chart specific options
  if (chartType === 'pie') {
    const pieOptions = {
      ...baseOptions,
      scales: {
        x: { display: false },
        y: { display: false },
      },
    };
    return (
      <div className="w-full h-[400px] flex items-center justify-center p-2">
        <Pie data={chartData} options={pieOptions} />
      </div>
    );
  }

  if (chartType === 'line') {
    return (
      <div className="w-full h-[400px]">
        <Line data={chartData} options={baseOptions} />
      </div>
    );
  }

  // Default to Bar chart
  return (
    <div className="w-full h-[400px]">
      <Bar data={chartData} options={baseOptions} />
    </div>
  );
};

export default ChartRenderer2D;
export { aggregateClientData };
