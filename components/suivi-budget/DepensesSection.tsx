'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Bar, Pie } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, PointElement, LineElement, ArcElement } from 'chart.js';
import { formatCurrency } from '@/lib/utils';
import { getConsommationBudgetGlobal, getConsommationTrimestre, getDetailsDepense } from '@/lib/request';
import { FiX, FiDownload, FiCalendar, FiFilter } from 'react-icons/fi';
import { TbChartPie, TbChartBar } from 'react-icons/tb';
import { useHasAnyRoleGlobal } from '@/lib/moduleVerifier';

// Enregistrer les composants nécessaires de Chart.js
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

interface DirectionData {
  direction: string;
  direction_id: number;
  total_budget: number;
  total_amount_year_to_date: number;
  trimestre_1: number;
  trimestre_2: number;
  trimestre_3: number;
  trimestre_4: number;
  depense_jour?: number;
  depense_mois?: number;
  depense_annuelle?: number;
}




const DepensesSection = () => {
  const [data, setData] = useState<DirectionData[]>([]);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedTrimestre, setSelectedTrimestre] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedDirection, setSelectedDirection] = useState<DirectionData | null>(null);
  const [isDirectionModalOpen, setIsDirectionModalOpen] = useState(false);

  const [userDirection, setUserDirection] = useState<string | null>(null);
  const isDirecteur = useHasAnyRoleGlobal(['DIRECTEUR']);

  const [directionsDepenses, setDirectionDepense] = useState([]);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);


  useEffect(() => {
    if (typeof window === 'undefined') return;

    try {
      const usrI = localStorage.getItem('usrI');
      if (usrI) {
        const parsed = JSON.parse(usrI);
        const dir = parsed?.direction?.direction ?? parsed?.direction;
        if (typeof dir === 'string' && dir.trim().length > 0) {
          setUserDirection(dir);
        }
      }
    } catch (e) {
      console.log('Erreur lecture usrI:', e);
    }

  }, []);


  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        console.log('Récupération des données pour l\'année:', selectedYear);

        // Récupérer les données budget (obligatoire)
        const budgetData = await getConsommationBudgetGlobal(selectedYear);
        console.log('Données brutes reçues - Budget:', budgetData);

        // Récupérer les données trimestres (optionnel)
        let trimesterData: any[] = [];
        try {
          trimesterData = await getConsommationTrimestre(selectedYear);
          console.log('Données brutes reçues - Trimestres:', trimesterData);
        } catch (trimErr) {
          console.log('Données trimestres non disponibles:', trimErr);
        }

        if (!Array.isArray(budgetData)) {
          throw new Error('Format de données budget inattendu');
        }

        const mergedData = budgetData.map((budgetItem: any) => {
          const trimesterItem = Array.isArray(trimesterData)
            ? trimesterData.find((t: any) =>
              t.direction_id === budgetItem.direction_id ||
              t.direction?.toLowerCase() === budgetItem.direction?.toLowerCase()
            )
            : null;

          return {
            ...budgetItem,
            direction: budgetItem.direction || trimesterItem?.direction,
            direction_id: budgetItem.direction_id || trimesterItem?.direction_id,
            total_budget: parseFloat(budgetItem.total_budget_alloue || "0"),
            total_amount_year_to_date: parseFloat(budgetItem.depense_annuelle || "0"),
            depense_jour: parseFloat(budgetItem.depense_jour || "0"),
            depense_mois: parseFloat(budgetItem.depense_mois || "0"),
            depense_annuelle: parseFloat(budgetItem.depense_annuelle || "0"),
            trimestre_1: parseFloat(trimesterItem?.trimestre_1 || "0"),
            trimestre_2: parseFloat(trimesterItem?.trimestre_2 || "0"),
            trimestre_3: parseFloat(trimesterItem?.trimestre_3 || "0"),
            trimestre_4: parseFloat(trimesterItem?.trimestre_4 || "0")
          };
        });

        const finalData = (isDirecteur && userDirection)
          ? mergedData.filter((item: any) =>
            (item?.direction || '').toString().trim().toLowerCase() === userDirection.toString().trim().toLowerCase()
          )
          : mergedData;

        console.log('Données fusionnées:', finalData);
        setData(finalData);
        setIsLoading(false);
      } catch (err) {
        console.log("Erreur lors de la récupération des données:", err);
        setError("Erreur lors du chargement des données");
        setIsLoading(false);
      }
    };

    fetchData();
  }, [selectedYear, selectedTrimestre, isDirecteur, userDirection]);



  const calculatePercentage = (value: number, total: number) => {
    if (total === 0) return 0;
    return Math.round((value / total) * 100);
  };

  const filteredData = data.filter(item => {
    // Filtrer les directions sans budget ni dépenses
    const hasBudget = (item.total_budget || 0) > 0;
    const hasExpenses = (item.total_amount_year_to_date || 0) > 0;

    if (selectedTrimestre !== 'all') {
      const trimestreKey = `trimestre_${selectedTrimestre}` as keyof DirectionData;
      return (item[trimestreKey] as number) > 0 && (hasBudget || hasExpenses);
    }

    return hasBudget || hasExpenses;
  });

  const budgetBarData = {
    labels: filteredData.map(item => item.direction),
    datasets: [
      {
        label: 'Budget alloué',
        data: filteredData.map(item => item.total_budget || 0),
        backgroundColor: 'rgba(75, 192, 192, 0.7)',
        borderColor: 'rgba(75, 192, 192, 1)',
        borderWidth: 1,
        barThickness: 20,
        maxBarThickness: 30,
        categoryPercentage: 0.6,
        barPercentage: 0.8,
      },
      {
        label: 'Dépenses',
        data: filteredData.map(item => item.total_amount_year_to_date || 0),
        backgroundColor: 'rgba(255, 159, 64, 0.7)',
        borderColor: 'rgba(255, 159, 64, 1)',
        borderWidth: 1,
        barThickness: 20,
        maxBarThickness: 30,
        categoryPercentage: 0.6,
        barPercentage: 0.8,
      }
    ]
  };

  const quarterlyPieData = {
    labels: filteredData.map(item => item.direction),
    datasets: [{
      data: filteredData.map(item => {
        // Si un trimestre est sélectionné, utiliser ce trimestre, sinon utiliser la somme de l'année
        if (selectedTrimestre !== 'all') {
          const trimestreKey = `trimestre_${selectedTrimestre}` as keyof DirectionData;
          return item[trimestreKey] as number;
        }
        // Si aucun trimestre n'est sélectionné, utiliser la dépense annuelle
        return item.total_amount_year_to_date || 0;
      }),
      backgroundColor: [
        'rgba(54, 162, 235, 0.7)',    // Bleu
        'rgba(255, 99, 132, 0.7)',    // Rouge
        'rgba(75, 192, 192, 0.7)',    // Turquoise
        'rgba(255, 159, 64, 0.7)',    // Orange
        'rgba(153, 102, 255, 0.7)',   // Violet
        'rgba(255, 205, 86, 0.7)',    // Jaune
        'rgba(54, 162, 235, 0.7)',    // Bleu clair
        'rgba(255, 99, 71, 0.7)',     // Rouge tomate
        'rgba(60, 179, 113, 0.7)',    // Vert moyen
        'rgba(147, 112, 219, 0.7)',   // Violet moyen
        // 'rgba(255, 165, 0, 0.7)',     // Orange foncé
        'rgba(46, 139, 87, 0.7)',     // Vert de mer
        'rgba(220, 20, 60, 0.7)'      // Rouge cramoisi
      ].slice(0, filteredData.length),
      borderColor: [
        'rgba(54, 162, 235, 1)',
        'rgba(255, 99, 132, 1)',
        'rgba(75, 192, 192, 1)',
        'rgba(255, 159, 64, 1)',
        'rgba(153, 102, 255, 1)',
        'rgba(255, 205, 86, 1)',
        'rgba(54, 162, 235, 1)',
        'rgba(255, 99, 71, 1)',
        'rgba(60, 179, 113, 1)',
        'rgba(147, 112, 219, 1)',
        // 'rgba(255, 165, 0, 1)',
        'rgba(46, 139, 87, 1)',
        'rgba(220, 20, 60, 1)'
      ].slice(0, filteredData.length),
      borderWidth: 1
    }]
  };



  const pieOptions = {
    responsive: true,
    maintainAspectRatio: false,
    layout: {
      padding: 0
    },
    plugins: {
      legend: {
        position: 'right' as const,
        labels: {
          boxWidth: 20,
          padding: 10,
          font: {
            size: 12
          },
          filter: (legendItem, data) => {
            // Ne pas afficher les légendes avec une valeur de 0
            return data.datasets[0].data[legendItem.index || 0] > 0;
          }
        }
      },
      tooltip: {
        callbacks: {
          label: (context: any) => {
            const label = context.label || '';
            const value = context.raw || 0;
            const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
            const percentage = Math.round((value / total) * 100);
            return `${label}: ${formatCurrency(value)} (${percentage}%)`;
          }
        }
      }
    }
  };

  // Fonction pour gérer le clic sur une ligne
  const handleRowClick = async (item: DirectionData) => {
    setSelectedDirection(item);
    setDirectionDepense([]); // Réinitialiser les données
    setIsDirectionModalOpen(true); // Ouvrir le modal immédiatement
    setIsLoadingDetails(true); // Afficher le spinner

    try {
      const response = await getDetailsDepense(selectedYear, item.direction_id);
      setDirectionDepense(response?.data || []);
    } catch (err) {
      console.error('Erreur lors du chargement des détails:', err);
    } finally {
      setIsLoadingDetails(false);
    }
  };
  const barChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: 'x' as const, // Force l'orientation verticale
    scales: {
      x: {
        ticks: {
          autoSkip: true,
          maxRotation: 45,
          minRotation: 45,
          padding: 10
        },
        grid: {
          display: false
        }
      },
      y: {
        beginAtZero: true,
        ticks: {
          callback: (value: any) => formatCurrency(Number(value)),
          autoSkip: true,
          maxTicksLimit: 10
        },
        grid: {
          display: true
        }
      }
    },
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          boxWidth: 20,
          padding: 15,
          font: {
            size: 12
          }
        }
      },
      tooltip: {
        callbacks: {
          label: (context: any) => {
            const label = context.dataset.label || '';
            const value = context.raw;
            const total = context.dataset.label === 'Budget alloué'
              ? context.dataset.data.reduce((a: number, b: number) => a + b, 0)
              : context.chart.data.datasets[0].data[context.dataIndex];
            const percentage = Math.round((value / total) * 100);
            return `${label}: ${formatCurrency(value)} (${percentage}%)`;
          }
        }
      }
    }
  };

  if (isLoading) return (
    <div className="flex items-center justify-center h-48 bg-white/60 backdrop-blur-sm rounded-xl border border-gray-100/50">
      <div className="flex flex-col items-center gap-2">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent"></div>
        <span className="text-xs text-gray-500">Chargement des données...</span>
      </div>
    </div>
  );

  if (error) return (
    <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl text-xs" role="alert">
      <strong className="font-semibold">Erreur : </strong>
      <span>{error}</span>
    </div>
  );

  if (data.length === 0) return (
    <div className="bg-amber-50 border border-amber-200 text-amber-700 px-4 py-3 rounded-xl text-xs">
      <p>Aucune donnée disponible pour l&apos;année sélectionnée.</p>
    </div>
  );

  return (
    <div className="w-full space-y-4">
      {/* Header avec filtres Z80 */}
      <div className="bg-white/70 backdrop-blur-sm rounded-xl border border-gray-100/50 p-4 shadow-sm">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-3">
          <div>
            <h2 className="text-sm font-bold text-gray-800">Rapport d&apos;analyse des dépenses</h2>
            <p className="text-[11px] text-gray-500">Consommation budgétaire annuelle par direction</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 bg-gray-50 rounded-lg px-2.5 py-1.5 border border-gray-100">
              <FiFilter className="text-gray-400 text-xs" />
              <select
                id="trimestre"
                value={selectedTrimestre}
                onChange={(e) => setSelectedTrimestre(e.target.value)}
                className="bg-transparent text-xs text-gray-700 border-none focus:ring-0 p-0 pr-6 cursor-pointer"
              >
                <option value="all">Toute l&apos;année</option>
                <option value="1">T1</option>
                <option value="2">T2</option>
                <option value="3">T3</option>
                <option value="4">T4</option>
              </select>
            </div>
            <div className="flex items-center gap-1.5 bg-gray-50 rounded-lg px-2.5 py-1.5 border border-gray-100">
              <FiCalendar className="text-gray-400 text-xs" />
              <select
                id="year-select"
                value={selectedYear}
                onChange={(e) => setSelectedYear(Number(e.target.value))}
                className="bg-transparent text-xs text-gray-700 border-none focus:ring-0 p-0 pr-6 cursor-pointer"
              >
                {Array.from({ length: 6 }, (_, i) => new Date().getFullYear() - i).map(year => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-1.5">
              <button className="flex items-center gap-1 px-2.5 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-[10px] font-medium transition-colors">
                <FiDownload className="text-xs" />
                XLS
              </button>
              <button className="flex items-center gap-1 px-2.5 py-1.5 bg-red-500 hover:bg-red-600 text-white rounded-lg text-[10px] font-medium transition-colors">
                <FiDownload className="text-xs" />
                PDF
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Graphiques Z80 */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <div className="bg-white/70 backdrop-blur-sm rounded-xl border border-gray-100/50 p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <TbChartBar className="text-primary text-sm" />
            <h3 className="text-xs font-semibold text-gray-800">Budget alloué vs Dépenses</h3>
          </div>
          <div className="h-[320px]">
            <Bar data={budgetBarData} options={barChartOptions} />
          </div>
        </div>

        <div className="bg-white/70 backdrop-blur-sm rounded-xl border border-gray-100/50 p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <TbChartPie className="text-primary text-sm" />
            <h3 className="text-xs font-semibold text-gray-800">Répartition par direction</h3>
          </div>
          <div className="h-[320px] flex items-center justify-center">
            <div className="w-[300px] h-[300px]">
              <Pie data={quarterlyPieData} options={pieOptions} />
            </div>
          </div>
        </div>
      </div>

      {/* Tableau Z80 */}
      <div className="bg-white/70 backdrop-blur-sm rounded-xl border border-gray-100/50 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-gray-50/80">
              <tr>
                <th className="px-3 py-2 text-left text-[10px] font-semibold text-gray-600 uppercase tracking-wide">Direction</th>
                <th className="px-3 py-2 text-right text-[10px] font-semibold text-gray-600 uppercase tracking-wide">Budget</th>
                <th className="px-3 py-2 text-right text-[10px] font-semibold text-gray-600 uppercase tracking-wide">Jour</th>
                <th className="px-3 py-2 text-right text-[10px] font-semibold text-gray-600 uppercase tracking-wide">Mois</th>
                <th className="px-3 py-2 text-right text-[10px] font-semibold text-gray-600 uppercase tracking-wide">Année</th>
                <th className="px-3 py-2 text-right text-[10px] font-semibold text-gray-600 uppercase tracking-wide">Écart</th>
                <th className="px-3 py-2 text-right text-[10px] font-semibold text-gray-600 uppercase tracking-wide">Consommé</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredData.map((item) => {
                const difference = (item.total_budget || 0) - (item.total_amount_year_to_date || 0);
                const pourcentageConsomme = calculatePercentage(item.total_amount_year_to_date, item.total_budget);

                return (
                  <tr
                    key={item.direction_id}
                    className="hover:bg-gray-50/80 cursor-pointer transition-colors"
                    onClick={() => handleRowClick(item)}
                  >
                    <td className="px-3 py-2.5 whitespace-nowrap text-xs font-medium text-gray-800">
                      {item.direction}
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap text-[11px] text-right text-gray-600">
                      {formatCurrency(item.total_budget || 0)}
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap text-[11px] text-right text-gray-500">
                      {formatCurrency(item.depense_jour || 0)}
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap text-[11px] text-right text-gray-500">
                      {formatCurrency(item.depense_mois || 0)}
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap text-[11px] text-right text-blue-600 font-medium">
                      {formatCurrency(item.depense_annuelle || 0)}
                    </td>
                    <td className={`px-3 py-2.5 whitespace-nowrap text-[11px] text-right font-semibold ${difference < 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                      {formatCurrency(difference)}
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <span className="text-[10px] text-gray-500 w-8 text-right">{pourcentageConsomme}%</span>
                        <div className="w-16 bg-gray-200 rounded-full h-1.5">
                          <div
                            className={`h-1.5 rounded-full transition-all ${pourcentageConsomme > 90 ? 'bg-red-500' : pourcentageConsomme > 70 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                            style={{ width: `${Math.min(pourcentageConsomme, 100)}%` }}
                          />
                        </div>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal des détails - Z80 avec createPortal */}
      {isDirectionModalOpen && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex justify-center items-center z-[9999]">
          <div className="bg-white rounded-xl w-[900px] max-h-[85vh] overflow-hidden shadow-2xl">
            {/* Header */}
            <div className="px-5 py-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-slate-50">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                    <TbChartBar className="text-primary text-lg" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-gray-800">Détails : {selectedDirection?.direction}</h3>
                    <p className="text-[10px] text-gray-500">Répartition par rubrique et centre de coût</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsDirectionModalOpen(false)}
                  className="p-1.5 text-gray-400 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <FiX className="text-lg" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="px-5 py-4 max-h-[60vh] overflow-y-auto">
              {isLoadingDetails ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent mb-3"></div>
                  <span className="text-xs text-gray-500">Chargement des détails...</span>
                </div>
              ) : directionsDepenses?.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <span className="text-xs text-gray-400">Aucune donnée disponible</span>
                </div>
              ) : (
                <table className="w-full">
                  <thead className="bg-gray-50/80 sticky top-0">
                    <tr>
                      <th className="px-3 py-2 text-left text-[10px] font-semibold text-gray-600 uppercase tracking-wide">Détails</th>
                      <th className="px-3 py-2 text-left text-[10px] font-semibold text-gray-600 uppercase tracking-wide">Code</th>
                      <th className="px-3 py-2 text-right text-[10px] font-semibold text-gray-600 uppercase tracking-wide">Alloué</th>
                      <th className="px-3 py-2 text-right text-[10px] font-semibold text-gray-600 uppercase tracking-wide">Dépensé</th>
                      <th className="px-3 py-2 text-right text-[10px] font-semibold text-gray-600 uppercase tracking-wide">Écart</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {directionsDepenses?.map((depense: any, index) => (
                      <React.Fragment key={index}>
                        <tr className="bg-primary/5">
                          <td className="px-3 py-2 text-xs font-semibold text-gray-800" colSpan={5}>
                            {depense?.rubrique}
                          </td>
                        </tr>
                        {depense?.centre?.map((centre: any, idx: number) => {
                          const totalAlloue = parseFloat(centre.montant);
                          const totalDepense = centre.transactions?.reduce((acc: number, transaction: any) => {
                            return acc + parseFloat(transaction.depense || 0);
                          }, 0) || 0;
                          const ecart = totalAlloue - totalDepense;

                          return (
                            <tr key={idx} className="hover:bg-gray-50/80 transition-colors">
                              <td className="px-3 py-2 text-[11px] text-gray-700">{centre.label || "N/A"}</td>
                              <td className="px-3 py-2 text-[11px] text-gray-500">{centre.code || "N/A"}</td>
                              <td className="px-3 py-2 text-[11px] text-right font-medium text-gray-800">
                                {totalAlloue.toLocaleString()} $
                              </td>
                              <td className="px-3 py-2 text-[11px] text-right text-gray-600">
                                {totalDepense.toLocaleString()} $
                              </td>
                              <td className={`px-3 py-2 text-[11px] text-right font-semibold ${ecart >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                                {ecart.toLocaleString()} $
                              </td>
                            </tr>
                          );
                        })}
                      </React.Fragment>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {/* Footer */}
            <div className="px-5 py-3 border-t border-gray-100 bg-gray-50/50 flex justify-end">
              <button
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-xs font-medium transition-colors"
                onClick={() => setIsDirectionModalOpen(false)}
              >
                Fermer
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

export default DepensesSection;