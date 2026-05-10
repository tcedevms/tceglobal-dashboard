import React from 'react';

type StatCardType = {
    chiffre: number;
    theme: string;
    showIndicator?: boolean;
    indicatorColor?: string;
    totalBudget?: number;
    isBudget?: boolean;
    pourcentage?: number;
    total?: number;
};

const DashCard: React.FC<StatCardType> = ({
    chiffre,
    theme,
    showIndicator = false,
    indicatorColor = 'red',
    totalBudget = 0,
    isBudget = false,
    pourcentage,
    total,
}) => {
    const isValidNumber = (num: number) => !isNaN(num) && num > 0;

    const budgetPercentage = isBudget && isValidNumber(chiffre) && isValidNumber(totalBudget) && totalBudget > 0
        ? ((chiffre / totalBudget) * 100).toFixed(0)
        : null;

    const getIndicatorBg = () => {
        switch (indicatorColor) {
            case 'green': return 'bg-emerald-500';
            case 'orange': return 'bg-amber-500';
            case 'red': return 'bg-red-500';
            default: return 'bg-gray-400';
        }
    };

    return (
        <div className="relative bg-white/70 backdrop-blur-sm border border-gray-100/50 rounded-lg w-[calc(33.33%-6px)] h-20 p-2.5 flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow">
            {/* Indicateur */}
            {showIndicator && (
                <div className={`absolute top-2 right-2 h-2 w-2 rounded-full ${getIndicatorBg()} animate-pulse`} />
            )}

            {/* Valeur principale */}
            <div className="flex items-baseline gap-1">
                {isBudget ? (
                    <>
                        <span className="text-base font-bold text-gray-800">{chiffre.toLocaleString()}</span>
                        <span className="text-[10px] text-gray-500">$</span>
                    </>
                ) : (
                    <>
                        <span className="text-base font-bold text-gray-800">{chiffre}</span>
                        {typeof total === 'number' && total > 0 && (
                            <span className="text-[10px] text-gray-400">/ {total}</span>
                        )}
                    </>
                )}
            </div>

            {/* Sous-info */}
            {isBudget && budgetPercentage && (
                <div className="flex items-center gap-1 mt-0.5">
                    <div className="flex-1 h-1 bg-gray-100 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-gradient-to-r from-primary to-secondary rounded-full transition-all"
                            style={{ width: `${Math.min(Number(budgetPercentage), 100)}%` }}
                        />
                    </div>
                    <span className="text-[10px] text-gray-500">{budgetPercentage}%</span>
                </div>
            )}

            {pourcentage !== undefined && !isBudget && (
                <div className="flex items-center gap-1 mt-0.5">
                    <div className="flex-1 h-1 bg-gray-100 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-gradient-to-r from-indigo-400 to-purple-500 rounded-full transition-all"
                            style={{ width: `${Math.min(pourcentage, 100)}%` }}
                        />
                    </div>
                    <span className="text-[10px] text-gray-500">{pourcentage}%</span>
                </div>
            )}

            {/* Label */}
            <span className="text-[10px] text-gray-500 mt-1 leading-tight">{theme}</span>
        </div>
    );
};

export default DashCard;
