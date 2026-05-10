"use client"
import { useState } from 'react';
import Image from 'next/image';
import { FiChevronDown } from 'react-icons/fi';

interface KpiCardProps {
    title: string;
    value: string;
    change: number;
    trend: string;
    periodLabel: string;
    color: string;
    manager?: {
        name: string;
        title: string;
        photoUrl?: string;
    };
    additionalKpis?: Array<{
        title: string;
        value: string;
        percent: number;
        trend: string;
        color: string;
    }>;
}

const KpiCard: React.FC<KpiCardProps> = ({
    title,
    value,
    change,
    manager,
    additionalKpis = []
}) => {
    const [isExpanded, setIsExpanded] = useState(false);

    const KPI_WEIGHTS = {
        progression: 0.25,
        kpi2_percent: 0.30,
        kpi3_percent: 0.25,
        kpi5_percent: 0.20
    };

    const calculateGlobalScore = () => {
        if (additionalKpis.length === 0) return change;
        if (additionalKpis.length < 4) return change;

        const weightedScore =
            (additionalKpis[0].percent * KPI_WEIGHTS.progression) +
            (additionalKpis[1].percent * KPI_WEIGHTS.kpi2_percent) +
            (additionalKpis[2].percent * KPI_WEIGHTS.kpi3_percent) +
            (additionalKpis[3].percent * KPI_WEIGHTS.kpi5_percent);

        return Math.round(weightedScore);
    };

    const globalScore = calculateGlobalScore();

    const getScoreStyle = (score: number) => {
        if (score >= 90) return { label: "Excellent", bg: "bg-emerald-100", text: "text-emerald-700" };
        if (score >= 80) return { label: "Très bon", bg: "bg-blue-100", text: "text-blue-700" };
        if (score >= 70) return { label: "Bon", bg: "bg-amber-100", text: "text-amber-700" };
        return { label: "À améliorer", bg: "bg-red-100", text: "text-red-700" };
    };

    const scoreStyle = getScoreStyle(globalScore);

    const getManagerPhoto = () => {
        if (title.includes("FINANCE")) return "/urs.png";
        if (title.includes("AIDE D'ACCÈS À LA JUSTICE ET RECOUVREMENT")) return "/gustave.png";
        if (title.includes("ETUDES, ENQUETES ET EVALUATIONS")) return "/blaise.jpeg";
        if (title.includes("RH ET JURIDIQUE")) return "/hugo.png";
        if (title.includes("ADMINISTRATION ET SERVICES GENERAUX")) return "/yves.png";
        if (title.includes("COMMUNICATION")) return "/joelle.png";
        if (title.includes("REPARATIONS")) return "/these.jpg";
        if (title.includes("AUDIT")) return "/noella.jpg";
        if (title.includes("PASSATION")) return "/kalombo.png";
        return manager?.photoUrl || "";
    };

    const getKpiColor = (color: string) => {
        if (color === 'green') return 'text-emerald-600';
        if (color === 'red') return 'text-red-500';
        return 'text-amber-600';
    };

    return (
        <div className="bg-white/80 backdrop-blur-sm rounded-lg border border-gray-100/50 overflow-hidden transition-all duration-300">
            {/* Vue compacte Z80 */}
            <div
                className="flex items-center justify-between p-2 md:p-2.5 cursor-pointer hover:bg-gray-50/50 transition-colors"
                onClick={() => additionalKpis.length > 0 && setIsExpanded(!isExpanded)}
            >
                <div className="flex items-center gap-2 md:gap-2.5 min-w-0 flex-1">
                    {manager?.photoUrl && !isExpanded && (
                        <div className="w-7 md:w-8 h-7 md:h-8 rounded-full overflow-hidden ring-2 ring-emerald-100 flex-shrink-0">
                            <Image
                                src={getManagerPhoto()}
                                alt={manager.name}
                                width={32}
                                height={32}
                                className="object-cover w-full h-full"
                            />
                        </div>
                    )}
                    <div className="min-w-0 flex-1">
                        <p className="text-[9px] md:text-[10px] font-semibold text-gray-800 truncate">{title}</p>
                        <p className="text-[8px] md:text-[9px] text-gray-500">{value}</p>
                    </div>
                </div>

                <div className="flex items-center gap-1.5 md:gap-2">
                    {!isExpanded && additionalKpis.length > 0 && (
                        <div className={`w-8 md:w-9 h-8 md:h-9 rounded-full ${scoreStyle.bg} flex items-center justify-center`}>
                            <span className={`text-[9px] md:text-[10px] font-bold ${scoreStyle.text}`}>{globalScore}%</span>
                        </div>
                    )}
                    {additionalKpis.length > 0 && (
                        <div className={`w-4 md:w-5 h-4 md:h-5 rounded-full bg-gray-100 flex items-center justify-center transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}>
                            <FiChevronDown className="text-[10px] md:text-xs text-gray-500" />
                        </div>
                    )}
                </div>
            </div>

            {/* Vue étendue Z80 */}
            {isExpanded && (
                <div className="border-t border-gray-100 bg-gray-50/30">
                    {/* Photo manager */}
                    {manager?.photoUrl && (
                        <div className="flex justify-center py-2 md:py-3 border-b border-gray-100">
                            <div className="w-12 md:w-14 h-12 md:h-14 rounded-full overflow-hidden ring-2 ring-emerald-200 ring-offset-2">
                                <Image
                                    src={getManagerPhoto()}
                                    alt={manager.name}
                                    width={56}
                                    height={56}
                                    className="object-cover"
                                />
                            </div>
                        </div>
                    )}

                    {/* KPIs détaillés */}
                    {additionalKpis.length > 0 && (
                        <div className="p-2 md:p-3 space-y-1 md:space-y-1.5">
                            {additionalKpis.map((kpi, index) => (
                                <div key={index} className="flex justify-between items-center py-0.5 md:py-1">
                                    <span className="text-[9px] md:text-[10px] text-gray-600">{kpi.title}</span>
                                    <span className={`text-[9px] md:text-[10px] font-bold ${getKpiColor(kpi.color)}`}>
                                        {kpi.percent}%
                                    </span>
                                </div>
                            ))}

                            {/* Score global */}
                            <div className="flex justify-between items-center pt-1.5 md:pt-2 mt-1.5 md:mt-2 border-t border-gray-200">
                                <div>
                                    <p className="text-[9px] md:text-[10px] font-medium text-gray-700">Score pondéré</p>
                                    <p className="text-[7px] md:text-[8px] text-gray-400 hidden sm:block">Achèv.(25%) Délais(30%) Livr.(25%) Budg.(20%)</p>
                                </div>
                                <div className="flex flex-col items-end gap-0.5 md:gap-1">
                                    <div className={`w-8 md:w-10 h-8 md:h-10 rounded-full ${scoreStyle.bg} flex items-center justify-center`}>
                                        <span className={`text-[10px] md:text-xs font-bold ${scoreStyle.text}`}>{globalScore}%</span>
                                    </div>
                                    <span className={`text-[7px] md:text-[8px] font-medium px-1 md:px-1.5 py-0.5 rounded-full ${scoreStyle.bg} ${scoreStyle.text}`}>
                                        {scoreStyle.label}
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default KpiCard;