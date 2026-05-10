import React, { useEffect, useState } from 'react';
import { FiCheckCircle, FiFileText, FiArchive, FiEdit3, FiBell, FiLayers } from 'react-icons/fi';
import { getAllMarches } from '../../lib/request';
import ModalMarches from './ModalMarches';

import type { Marche } from '../../lib/types';

const cardStyle =
    'relative flex flex-col items-center justify-center bg-white rounded-2xl shadow-lg px-8 py-2 min-w-[180px] max-w-[220px] border-t-4 transition-transform duration-200 hover:scale-[1.03] hover:shadow-xl';

const Marches: React.FC = () => {
    const [modalOpen, setModalOpen] = useState(false);
    const [filteredMarches, setFilteredMarches] = useState<Marche[]>([]);

    const [marches, setMarches] = useState<Marche[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setLoading(true);
        getAllMarches().then(data => {
            setMarches(Array.isArray(data) ? data : []);
            console.log("marches", marches);
            setLoading(false);
        });
    }, []);

    // Comptages par catégorie
    const countANO = marches.filter(m => m.ano_rapport_analyse === 'OUI').length;
    const countPublication1 = marches.filter(m => m.asPublic === 'OUI').length;
    const countDepot = marches.filter(m => m.asDepot === 'OUI').length;
    const countSousCommission = marches.filter(m => m.subCommission_analyse === 'OUI').length;
    const countMisePoint = marches.filter(m => m.mise_point_contrat === 'OUI').length;
    const countNotifDef = marches.filter(m => m.notif_def === 'OUI').length;

    // Liste des cards
    const totalMarches = marches.length;
    const cards = [
        {
            label: 'Total marchés',
            value: totalMarches,
            icon: <FiLayers className="text-indigo-500" />, color: 'border-indigo-400', circle: 'bg-indigo-100',
        },
        {
            label: '1er ANO',
            value: countANO,
            icon: <FiCheckCircle className="text-blue-500" />, color: 'border-blue-400', circle: 'bg-blue-100',
        },
        {
            label: 'Première PUBLICATION',
            value: countPublication1,
            icon: <FiFileText className="text-purple-500" />, color: 'border-purple-400', circle: 'bg-purple-100',
        },
        {
            label: 'DÉPÔT (ouverture plis)',
            value: countDepot,
            icon: <FiArchive className="text-cyan-500" />, color: 'border-cyan-400', circle: 'bg-cyan-100',
        },
        {
            label: 'Sous commission',
            value: countSousCommission,
            icon: <FiEdit3 className="text-pink-500" />, color: 'border-pink-400', circle: 'bg-pink-100',
        },
        {
            label: 'Mise au point de contrat',
            value: countMisePoint,
            icon: <FiEdit3 className="text-green-500" />, color: 'border-green-400', circle: 'bg-green-100',
        },
        {
            label: 'Notification définitive',
            value: countNotifDef,
            icon: <FiBell className="text-yellow-500" />, color: 'border-yellow-400', circle: 'bg-yellow-100',
        },
    ];

    // Pourcentage pour chaque rubrique (hors total)
    const getPercent = (val: number) => totalMarches > 0 ? Math.round((val / totalMarches) * 100) : 0;

    // Définir les filtres pour chaque card
    const cardFilters = [
        // Total marchés : tous
        () => marches,
        // 1er ANO
        () => marches.filter(m => m.ano_rapport_analyse === 'OUI'),
        // Première PUBLICATION
        () => marches.filter(m => m.asPublic === 'OUI'),
        // DÉPÔT (ouverture plis)
        () => marches.filter(m => m.asDepot === 'OUI'),
        // Sous commission
        () => marches.filter(m => m.subCommission_analyse === 'OUI'),
        // Mise au point de contrat
        () => marches.filter(m => m.mise_point_contrat === 'OUI'),
        // Notification définitive
        () => marches.filter(m => m.notif_def === 'OUI'),
    ];

    // Gestion du clic sur une card
    const handleCardClick = (idx: number) => {
        setFilteredMarches(cardFilters[idx]());
        setModalOpen(true);
    };

    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-wrap gap-6 justify-center">
                {cards.map((card, idx) => (
                    <div
                        key={card.label}
                        className={`${cardStyle} ${card.color} group cursor-pointer`}
                        onClick={() => handleCardClick(idx)}
                    >
                        {/* Icône dans un cercle */}
                        <div className={`w-8 h-8 flex items-center justify-center rounded-full shadow-md mb-1 ${card.circle} group-hover:scale-105 transition-transform duration-200`}>
                            <span className="text-lg">{card.icon}</span>
                        </div>
                        {/* Valeur */}
                        <div className="text-lg font-extrabold text-gray-800 mb-0.5 tracking-tight drop-shadow-sm">
                            {loading ? <span className="opacity-40 animate-pulse">...</span> : card.value}
                        </div>
                        {/* Label */}
                        <div className="text-xs font-semibold text-gray-700 mb-0.5 text-center whitespace-pre-line leading-tight">
                            {card.label}
                        </div>
                        {/* Progress bar et % */}
                        {idx !== 0 && (
                            <div className="w-full mt-0.5">
                                <div className="flex items-center justify-between mb-0.5">
                                    <span className="text-[10px] text-gray-400">{getPercent(card.value)}%</span>
                                    <span className="text-[10px] text-gray-400">{card.value}/{totalMarches}</span>
                                </div>
                                <div className="w-full h-1 bg-gray-200 rounded-full overflow-hidden">
                                    <div
                                        className={`h-full rounded-full transition-all duration-500 ${card.color.replace('border-', 'bg-')}`}
                                        style={{ width: `${getPercent(card.value)}%` }}
                                    />
                                </div>
                            </div>
                        )}
                    </div>
                ))}
            </div>
            {/* Modal d'affichage des marchés filtrés */}
            <ModalMarches open={modalOpen} onClose={() => setModalOpen(false)} marches={filteredMarches} />
        </div>
    );
};

export default Marches;