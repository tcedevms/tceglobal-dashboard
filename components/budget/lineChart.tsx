"use client";
import React from "react";
import { Line } from "react-chartjs-2";
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
} from "chart.js";

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend
);

interface LineChartProps {
    year: number;
    direction?: string;
    trimestre?: string;
    data: any[];
}

const LineChart = ({ year, direction, data }: LineChartProps) => {
    const formatData = () => {
        // Si une direction est spécifique, on montre l'évolution des trimestres
        if (direction) {
            const selectedData = data.find(item => item.direction === direction);
            if (!selectedData) return { labels: [], datasets: [] };

            return {
                labels: ['Trimestre 1', 'Trimestre 2', 'Trimestre 3', 'Trimestre 4'],
                datasets: [
                    {
                        label: `Dépenses ${direction}`,
                        data: [
                            parseFloat(selectedData.trimestre_1) || 0,
                            parseFloat(selectedData.trimestre_2) || 0,
                            parseFloat(selectedData.trimestre_3) || 0,
                            parseFloat(selectedData.trimestre_4) || 0
                        ],
                        borderColor: 'rgb(75, 192, 192)',
                        backgroundColor: 'rgba(75, 192, 192, 0.5)',
                        tension: 0.1
                    }
                ]
            };
        }

        // Sinon, on montre l'évolution globale par trimestre
        const labels = ['Trimestre 1', 'Trimestre 2', 'Trimestre 3', 'Trimestre 4'];
        const trimestreKeys = ['trimestre_1', 'trimestre_2', 'trimestre_3', 'trimestre_4'];

        return {
            labels,
            datasets: data.map((item, index) => ({
                label: item.direction,
                data: trimestreKeys.map(key => parseFloat(item[key]) || 0),
                borderColor: `hsl(${(index * 360) / data.length}, 70%, 50%)`,
                backgroundColor: `hsl(${(index * 360) / data.length}, 70%, 50%, 0.5)`,
                tension: 0.1
            }))
        };
    };

    const chartData = formatData();

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'top' as const,
                display: chartData.labels.length > 0
            },
            title: {
                display: true,
                text: direction
                    ? `Évolution des dépenses ${direction} (${year})`
                    : `Évolution des dépenses par trimestre (${year})`,
            },
            tooltip: {
                callbacks: {
                    label: function (context: any) {
                        let label = context.dataset.label || '';
                        if (label) {
                            label += ': ';
                        }
                        label += new Intl.NumberFormat('fr-FR', {
                            style: 'currency',
                            currency: 'USD'
                        }).format(context.raw);
                        return label;
                    }
                }
            }
        },
        scales: {
            y: {
                beginAtZero: true,
                ticks: {
                    callback: function (value: any) {
                        return new Intl.NumberFormat('fr-FR', {
                            style: 'currency',
                            currency: 'USD',
                            maximumFractionDigits: 0
                        }).format(value);
                    }
                }
            }
        }
    };

    return (
        <div style={{ width: "100%", height: "100%" }}>
            {chartData.labels.length > 0 ? (
                <Line data={chartData} options={options} />
            ) : (
                <div className="flex items-center justify-center h-full">
                    Aucune donnée disponible
                </div>
            )}
        </div>
    );
};

export default LineChart;