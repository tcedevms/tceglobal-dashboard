"use client";
import React from "react";
import { Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend
);

interface PieChartProps {
  year: number;
  direction?: string;
  trimestre?: string;
  data: any[];
  budgetData: any[];
}

const PieChart = ({ year, direction, trimestre, data, budgetData }: PieChartProps) => {
  const formatData = () => {
    // Si une direction est sélectionnée, montrer la répartition par trimestre
    if (direction) {
      const selectedData = data.find(item => item.direction === direction);
      if (!selectedData) return { labels: [], datasets: [] };

      const labels = ['T1', 'T2', 'T3', 'T4'];
      const values = [
        parseFloat(selectedData.trimestre_1) || 0,
        parseFloat(selectedData.trimestre_2) || 0,
        parseFloat(selectedData.trimestre_3) || 0,
        parseFloat(selectedData.trimestre_4) || 0
      ];

      // Filtrer les trimestres sans données si un trimestre spécifique est sélectionné
      if (trimestre) {
        return {
          labels: [`T${trimestre}`],
          datasets: [{
            label: `Dépenses T${trimestre}`,
            data: [values[parseInt(trimestre) - 1]],
            backgroundColor: ["rgba(54, 162, 235, 0.6)"],
            borderColor: ["rgba(54, 162, 235, 1)"],
            borderWidth: 1
          }]
        };
      }

      return {
        labels,
        datasets: [{
          label: `Dépenses ${direction}`,
          data: values,
          backgroundColor: [
            "rgba(255, 99, 132, 0.6)",
            "rgba(54, 162, 235, 0.6)",
            "rgba(255, 206, 86, 0.6)",
            "rgba(75, 192, 192, 0.6)"
          ],
          borderColor: [
            "rgba(255, 99, 132, 1)",
            "rgba(54, 162, 235, 1)",
            "rgba(255, 206, 86, 1)",
            "rgba(75, 192, 192, 1)"
          ],
          borderWidth: 1
        }]
      };
    }

    // Sinon, montrer la répartition par direction (avec budget si disponible)
    const labels = data.map(item => item.direction);
    const depenses = data.map(item => 
      parseFloat(item.trimestre_1 || 0) + 
      parseFloat(item.trimestre_2 || 0) + 
      parseFloat(item.trimestre_3 || 0) + 
      parseFloat(item.trimestre_4 || 0)
    );

    // Préparer les données pour afficher à la fois budget et dépenses si disponible
    const datasets = [{
      label: 'Dépenses',
      data: depenses,
      backgroundColor: labels.map((_, i) => 
        `hsl(${(i * 360) / labels.length}, 70%, 50%)`
      ),
      borderColor: labels.map((_, i) => 
        `hsl(${(i * 360) / labels.length}, 70%, 30%)`
      ),
      borderWidth: 1
    }];

    // Ajouter le budget comme deuxième dataset si disponible
    if (budgetData.length > 0) {
      const budgetValues = labels.map(label => {
        const dirBudget = budgetData.find(b => b.direction === label);
        return dirBudget ? parseFloat(dirBudget.total_budget_alloue) : 0;
      });

      datasets.push({
        label: 'Budget alloué',
        data: budgetValues,
        backgroundColor: labels.map((_, i) => 
          `hsl(${(i * 360) / labels.length}, 30%, 70%)`
        ),
        borderColor: labels.map((_, i) => 
          `hsl(${(i * 360) / labels.length}, 30%, 50%)`
        ),
        borderWidth: 1
      });
    }

    return { labels, datasets };
  };

  const chartData = formatData();

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right' as const,
        display: chartData.labels.length > 0,
        labels: {
          boxWidth: 15,
          padding: 15
        }
      },
      title: {
        display: true,
        text: direction 
          ? trimestre
            ? `Dépenses ${direction} - T${trimestre} ${year}`
            : `Dépenses ${direction} par trimestre (${year})`
          : `Répartition des dépenses par direction (${year})`,
        font: {
          size: 16
        }
      },
      tooltip: {
        callbacks: {
          label: function(context: any) {
            const label = context.dataset.label || '';
            const value = new Intl.NumberFormat('fr-FR', { 
              style: 'currency', 
              currency: 'USD',
              maximumFractionDigits: 0
            }).format(context.raw);
            
            // Calcul du pourcentage pour le dataset principal
            if (context.datasetIndex === 0) {
              const total = context.chart.data.datasets[0].data.reduce((a: number, b: number) => a + b, 0);
              const percentage = Math.round((context.raw / total) * 100);
              return `${label}: ${value} (${percentage}%)`;
            }
            return `${label}: ${value}`;
          }
        }
      },
      // Afficher les valeurs en pourcentage au centre si une seule donnée
      ...(direction && trimestre && {
        datalabels: {
          formatter: (value: number) => {
            return new Intl.NumberFormat('fr-FR', {
              style: 'currency',
              currency: 'USD'
            }).format(value);
          },
          color: '#fff'
        }
      })
    },
    // Pour afficher deux datasets (budget et dépenses) en anneau
    ...(budgetData.length > 0 && !direction && {
      cutout: '60%'
    })
  };

  return (
    <div className="w-full h-full flex flex-col">
      {chartData.labels.length > 0 ? (
        <>
          <div className="flex-grow">
            <Pie data={chartData} options={options} />
          </div>
          {direction && !trimestre && (
            <div className="text-xs text-gray-500 mt-2 text-center">
              T1: Trimestre 1, T2: Trimestre 2, T3: Trimestre 3, T4: Trimestre 4
            </div>
          )}
        </>
      ) : (
        <div className="flex items-center justify-center h-full">
          Aucune donnée disponible pour les filtres sélectionnés
        </div>
      )}
    </div>
  );
};

export default PieChart;