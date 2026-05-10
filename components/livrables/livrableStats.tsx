import React from 'react';

interface LivrableStatProps {
    titre: string;
    effectif: number;
    icon: React.ElementType;
    color: string;
    pourcentage: number;
    onClick: () => void;
    isSelected: boolean;
}

const LivrableStat: React.FC<LivrableStatProps> = ({
    titre,
    effectif,
    icon: Icon,
    color,
    pourcentage,
    onClick,
    isSelected,
}) => {
    return (
        <div
            className={`bg-white/70 backdrop-blur-sm rounded-xl p-3 cursor-pointer transition-all duration-200 hover:shadow-md ${isSelected
                ? 'ring-2 ring-offset-1 shadow-md'
                : 'border border-gray-100/50'
                }`}
            style={{
                ['--tw-ring-color' as string]: isSelected ? color : undefined,
                boxShadow: isSelected ? `0 4px 12px ${color}20` : undefined
            } as React.CSSProperties}
            onClick={onClick}
        >
            <div className='flex items-center justify-between mb-2'>
                <div
                    className='w-8 h-8 rounded-lg flex items-center justify-center'
                    style={{ backgroundColor: `${color}15` }}
                >
                    {Icon && <Icon className='text-base' style={{ color }} />}
                </div>
                <div
                    className='w-9 h-9 rounded-full flex items-center justify-center'
                    style={{
                        background: `conic-gradient(${color} ${pourcentage * 3.6}deg, #e5e7eb ${pourcentage * 3.6}deg)`
                    }}
                >
                    <div className='w-7 h-7 rounded-full bg-white flex items-center justify-center'>
                        <span className='text-[8px] font-bold text-gray-700'>{pourcentage}%</span>
                    </div>
                </div>
            </div>
            <div>
                <h4 className='text-xl font-bold text-gray-800'>{effectif}</h4>
                <p className='text-[10px] text-gray-500 mt-0.5'>{titre}</p>
            </div>
        </div>
    );
};

export default LivrableStat;