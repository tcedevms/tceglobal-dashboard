import React from 'react';
import { TbWorld } from 'react-icons/tb';

interface DepartmentAverageProps {
    department: string;
    average: any;
    isGlobal?: boolean;
}

const DepartmentAverage: React.FC<DepartmentAverageProps> = ({ average, isGlobal }) => {
    const getColorClasses = (value: number) => {
        if (value >= 90) return { bg: 'bg-emerald-100', text: 'text-emerald-700', ring: 'ring-emerald-200' };
        if (value >= 75) return { bg: 'bg-blue-100', text: 'text-blue-700', ring: 'ring-blue-200' };
        if (value >= 60) return { bg: 'bg-amber-100', text: 'text-amber-700', ring: 'ring-amber-200' };
        return { bg: 'bg-red-100', text: 'text-red-700', ring: 'ring-red-200' };
    };

    const colors = getColorClasses(average);

    if (isGlobal) {
        const getGlobalLabel = (value: number) => {
            if (value >= 90) return { label: "Excellent", color: "bg-emerald-500" };
            if (value >= 75) return { label: "Très bon", color: "bg-blue-500" };
            if (value >= 60) return { label: "Bon", color: "bg-amber-500" };
            return { label: "À améliorer", color: "bg-red-500" };
        };
        const globalStyle = getGlobalLabel(average);

        return (
            <div className="flex justify-center mb-3 md:mb-4">
                <div className="w-full bg-white/80 backdrop-blur-sm rounded-xl md:rounded-2xl px-4 md:px-6 py-3 md:py-4 shadow-lg border border-gray-100/50 flex flex-col items-center justify-center gap-3 md:gap-4">
                    {/* Cercle avec pourcentage */}
                    <div className="relative">
                        <div
                            className="w-16 md:w-20 h-16 md:h-20 rounded-full flex items-center justify-center"
                            style={{
                                background: `conic-gradient(#10b981 ${average * 3.6}deg, #e5e7eb ${average * 3.6}deg)`
                            }}
                        >
                            <div className="w-12 md:w-16 h-12 md:h-16 rounded-full bg-white flex items-center justify-center">
                                <span className="text-lg md:text-xl font-bold text-gray-800">{average}%</span>
                            </div>
                        </div>
                    </div>
                    {/* Infos */}
                    <div className="flex flex-col items-center">
                        <div className="flex items-center gap-1.5 md:gap-2 mb-0.5 md:mb-1">
                            <TbWorld className="text-emerald-500 text-base md:text-lg" />
                            <span className="text-xs md:text-sm font-bold text-gray-800">Performance Globale</span>
                        </div>
                        <p className="text-[9px] md:text-[10px] text-gray-500 mb-1.5 md:mb-2 text-center">Moyenne pondérée de toutes les directions</p>
                        <span className={`text-[9px] md:text-[10px] font-medium text-white px-2 py-0.5 rounded-full ${globalStyle.color} w-fit`}>
                            {globalStyle.label}
                        </span>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="flex justify-center mb-2 md:mb-3">
            <div className={`w-10 md:w-12 h-10 md:h-12 rounded-full ${colors.bg} ${colors.ring} ring-2 flex items-center justify-center`}>
                <span className={`text-xs md:text-sm font-bold ${colors.text}`}>{average}%</span>
            </div>
        </div>
    );
};

export default DepartmentAverage;