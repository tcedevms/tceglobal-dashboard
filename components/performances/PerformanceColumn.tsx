"use client"
import React from 'react';
import ManagerProfile from './ManagerProfile';
import KpiCard from './kpicard';
import DepartmentAverage from './departementAverage'

interface KpiData {
    title: string;
    value: string | number;
    change: number;
    trend: string;
    periodLabel: string;
    color: string;
    additionalKpis?: Array<{
        title: string;
        value: string;
        percent: number;
        trend: string;
        color: string;
    }>;
}

interface PerformanceColumnProps {
    manager: {
        name: string;
        title: string;
        photoUrl?: string;
        department: string;
    };
    kpis: KpiData[];
    departmentAverage?: number | string;
    isGlobalCard?: boolean;
}

const PerformanceColumn: React.FC<PerformanceColumnProps> = ({
    manager,
    kpis,
    departmentAverage,
    isGlobalCard = false
}) => {
    const getDepartmentAverage = () => {
        if (isGlobalCard && typeof departmentAverage === 'number') {
            return departmentAverage;
        }

        if (typeof departmentAverage === 'number') return departmentAverage;
        if (typeof departmentAverage === 'string') return departmentAverage;

        if (!kpis || kpis.length === 0) return 0;

        // Pondérations identiques à suivi-des-performances (4 KPIs sans efficacité ressources)
        // Taux d'achèvement: 25%, Respect délais: 30%, Qualité livrables: 25%, Respect budget: 20%
        const weights = [0.25, 0.30, 0.25, 0.20];

        const weightedAverages = kpis.map(kpi => {
            if (!kpi.additionalKpis || kpi.additionalKpis.length < 4) return 0;

            const values = [
                kpi.additionalKpis[0]?.percent ?? 0, // Taux d'achèvement
                kpi.additionalKpis[1]?.percent ?? 0, // Respect délais
                kpi.additionalKpis[2]?.percent ?? 0, // Qualité livrables
                kpi.additionalKpis[3]?.percent ?? 0, // Respect budget (maintenant index 3)
            ];

            return values.reduce((acc, val, idx) => acc + (val * weights[idx]), 0);
        });

        if (weightedAverages.length === 0) return 0;

        const sum = weightedAverages.reduce((acc, val) => acc + val, 0);
        return Math.round(sum / weightedAverages.length);
    };

    const avg = getDepartmentAverage();
    const formattedAvg = typeof avg === 'number'
        ? avg.toLocaleString('fr-FR', { minimumFractionDigits: 0, maximumFractionDigits: 0 })
        : avg;

    return (
        <div className={`bg-white/70 backdrop-blur-sm rounded-xl border border-gray-100/50 p-3 md:p-4 shadow-sm ${isGlobalCard ? 'w-full' : 'max-w-2xl mx-auto'}`}>
            <ManagerProfile
                name={manager.name}
                title={manager.title}
                photoUrl={manager.photoUrl}
                department={manager.department}
                darkTextInDarkMode={true}
            />

            {/* Directions rattachées directement au DG - en colonne verticale */}
            {isGlobalCard && kpis.length > 1 && (
                <div className="mt-3 mb-3">
                    <div className="flex flex-col gap-2 max-w-md mx-auto">
                        {kpis.slice(1).map((kpi, index) => {
                            const photoUrl = kpi.title.toUpperCase().includes('COORDINATION')
                                ? '/unknown.jpg'
                                : manager.photoUrl;
                            return (
                                <KpiCard
                                    key={index}
                                    title={kpi.title}
                                    value={typeof kpi.value === 'number' ? kpi.value.toString() : kpi.value}
                                    change={kpi.change}
                                    trend={kpi.trend}
                                    periodLabel={kpi.periodLabel}
                                    color={kpi.color}
                                    manager={{
                                        name: manager.name,
                                        title: manager.title,
                                        photoUrl: photoUrl
                                    }}
                                    additionalKpis={kpi.additionalKpis}
                                />
                            );
                        })}
                    </div>
                </div>
            )}

            <DepartmentAverage
                department={manager.department}
                average={formattedAvg}
                isGlobal={isGlobalCard}
            />
            {!isGlobalCard && (
                <div className="space-y-2">
                    {kpis.length > 0 ? (
                        kpis.map((kpi, index) => (
                            <KpiCard
                                key={index}
                                title={kpi.title}
                                value={typeof kpi.value === 'number' ? kpi.value.toString() : kpi.value}
                                change={kpi.change}
                                trend={kpi.trend}
                                periodLabel={kpi.periodLabel}
                                color={kpi.color}
                                manager={{
                                    name: manager.name,
                                    title: manager.title,
                                    photoUrl: manager.photoUrl
                                }}
                                additionalKpis={kpi.additionalKpis}
                            />
                        ))
                    ) : (
                        <div className="text-center py-6 text-xs text-gray-400">
                            Aucune donnée disponible
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default PerformanceColumn;