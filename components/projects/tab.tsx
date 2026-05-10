'use client';
import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import SubProject from "./../../components/projects/subProject";
import { TbSubtask } from "react-icons/tb";
import { LiaCommentSolid } from "react-icons/lia";
import { MdHistory } from "react-icons/md";
import { RxCross2 } from "react-icons/rx";
import { MdDateRange } from "react-icons/md";
import { PiUsersFour } from "react-icons/pi";
import { IoMdTime } from "react-icons/io";
import { FaFilePdf } from "react-icons/fa";
import SubActivityTab from "./formSubActivity";
import { dateDiff } from './../../lib/dateDiff';
import { IoLocationOutline } from "react-icons/io5";
import { TbReportAnalytics } from "react-icons/tb";
import ValidationSousActivity from './validationSousActivite';
import { getFileLink, deleteSubActivity } from './../../lib/request';
import { WiMoonAltThirdQuarter } from "react-icons/wi";
import Commentaires from './commentaires';
import { useControlAccessModuleAndPrivilege } from './../../lib/moduleVerifier';
import { FaRegTrashCan } from "react-icons/fa6";
import ShowAlert from './../swal';

type SubActivity = {
    titre: string;
    responsable: string;
    fin: string;
    status: string;
    id: number;
    budget: number;
    debut: string;
    budgetConsomme: number;
    resultat: string;
    province: string;
    livrable: any;
    dateFinReel: string;
    autreService: string;
    typelivrable: any;
    agentValidateur: any
};

type DetailsDraft = {
    subactivities?: SubActivity[];
    annotations?: any;
    status: string;
    direction: string;
};

type SubActivitiesTabsProps = {
    details?: DetailsDraft;
};

const FlowBiteTab: React.FC<SubActivitiesTabsProps> = ({ details }) => {
    const [selectedSubProject, setSelectedSubProject] = useState<SubActivity | null>(null);
    const [userDirection, setUserDirection] = useState<string | null>(null);
    const [showDeletePopup, setShowDeletePopup] = useState(false);
    const [selectedSubActivityId, setSelectedSubActivityId] = useState<any>(null);
    const [activeTab, setActiveTab] = useState<'subactivities' | 'comments' | 'history'>('subactivities');

    const handleLivrableLink = async (fileName: any) => {
        try {
            const link = await getFileLink(fileName);
            window.open(link?.src, "_blank");
        } catch (error) {
            console.log("Error fetching file link:", error);
        }
    };

    const handleSubProjectClick = (subProject: SubActivity) => {
        setSelectedSubProject(subProject);
    };

    const closeDrawer = () => {
        setSelectedSubProject(null);
    };

    const formatDate = (dateString: string): string => {
        const options: Intl.DateTimeFormatOptions = {
            day: "numeric",
            month: "long",
            year: "numeric",
        };
        const date = new Date(dateString);
        return date.toLocaleDateString("fr-FR", options);
    };

    const handleDeleteSubProject = async (id: any) => {
        try {
            const response = await deleteSubActivity(id);
            console.log("response", response);
            ShowAlert("Succès", "Sous activité supprimée avec succès.", "success", true);
            setSelectedSubProject(null);
        } catch (error) {
            console.log("Error deleting sub-activity:", error);
            ShowAlert("Erreur", "Une erreur est survenue lors de la suppression.", "error", false);
        }
    };

    useEffect(() => {
        const userData = localStorage.getItem("usrI");
        if (userData) {
            const user = JSON.parse(userData);
            if (user.direction) {
                setUserDirection(user.direction);
            }
        }
    }, []);

    useEffect(() => {
        if (selectedSubProject) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => {
            document.body.style.overflow = '';
        };
    }, [selectedSubProject]);

    const hasAccess = useControlAccessModuleAndPrivilege("SUIVI ACTIVITE", "CONSULTER");
    const canEdit = Boolean(hasAccess || (userDirection && details?.direction === userDirection));

    return (
        <div className="overflow-x-auto relative">
            {/* Custom Tabs */}
            <div className="flex items-center gap-1 mb-3 bg-gray-100/60 p-1 rounded-lg w-fit">
                <button
                    onClick={() => setActiveTab('subactivities')}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${activeTab === 'subactivities' ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                >
                    <TbSubtask className="text-sm" />
                    Sous-activités ({details?.subactivities?.length || 0})
                </button>
                <button
                    onClick={() => setActiveTab('comments')}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${activeTab === 'comments' ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                >
                    <LiaCommentSolid className="text-sm" />
                    Commentaires ({details?.annotations?.length || 0})
                </button>
                <button
                    onClick={() => setActiveTab('history')}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${activeTab === 'history' ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                >
                    <MdHistory className="text-sm" />
                    Historique
                </button>
            </div>

            {/* Tab Content */}
            {activeTab === 'subactivities' && (
                <div className="w-full">
                    <div className="flex justify-between items-center mb-3">
                        <span className="text-xs text-gray-500">
                            {details?.subactivities?.length || 0} sous-activité(s)
                        </span>
                        {details?.status !== "Terminé" && (canEdit || hasAccess) && <SubActivityTab />}
                    </div>

                    <div className="bg-white/60 backdrop-blur-sm rounded-xl border border-gray-100/50 overflow-hidden">
                        <div className="flex items-center bg-gray-50/80 px-4 py-2 border-b border-gray-100">
                            <div className="w-[5%]"></div>
                            <div className="w-[28%] pr-4">
                                <span className="text-[10px] font-semibold text-gray-600 uppercase tracking-wide">Titre</span>
                            </div>
                            <div className="w-[22%] pl-2">
                                <span className="text-[10px] font-semibold text-gray-600 uppercase tracking-wide">Division</span>
                            </div>
                            <div className="w-[15%] text-center">
                                <span className="text-[10px] font-semibold text-gray-600 uppercase tracking-wide">Statut</span>
                            </div>
                            <div className="w-[15%] text-center">
                                <span className="text-[10px] font-semibold text-gray-600 uppercase tracking-wide">Deadline</span>
                            </div>
                            <div className="w-[15%] text-right">
                                <span className="text-[10px] font-semibold text-gray-600 uppercase tracking-wide">Budget</span>
                            </div>
                        </div>

                        <div className="divide-y divide-gray-50">
                            {details?.subactivities && details.subactivities.length > 0 ? (
                                details.subactivities.map((sub) => (
                                    <div
                                        key={sub.id}
                                        onClick={() => handleSubProjectClick(sub)}
                                        className="cursor-pointer"
                                    >
                                        <SubProject
                                            titre={sub.titre}
                                            responsable={sub.responsable}
                                            fin={sub.fin}
                                            status={sub.status}
                                            id={sub.id}
                                            budget={sub.budget}
                                            debut={sub.debut}
                                            canEdit={canEdit}
                                            livrable={sub.livrable}
                                            typelivrable={sub.typelivrable}
                                            province={sub.province}
                                            autreService={sub.autreService}
                                        />
                                    </div>
                                ))
                            ) : (
                                <div className="py-6 text-center">
                                    <p className="text-xs text-gray-400">Aucune sous-activité</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'comments' && (
                <Commentaires details={details} />
            )}

            {activeTab === 'history' && (
                <div className="py-6 text-center">
                    <p className="text-xs text-gray-400">Historique à venir</p>
                </div>
            )}

            {/* Drawer for the SubProject details - rendu via portal */}
            {selectedSubProject && typeof document !== 'undefined' && createPortal(
                <div className="fixed inset-0 z-[9999]">
                    {/* Overlay */}
                    <div
                        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                        onClick={closeDrawer}
                    />
                    {/* Drawer */}
                    <div className="absolute top-0 right-0 h-screen w-[500px] bg-white shadow-2xl flex flex-col">
                        {/* Header du drawer */}
                        <div className={`px-5 py-4 border-b flex-shrink-0 ${selectedSubProject?.status === 'cloturé' ? 'bg-gradient-to-r from-emerald-50 to-green-50 border-emerald-100' : 'bg-gradient-to-r from-gray-50 to-slate-50 border-gray-100'}`}>
                            <div className="flex items-start justify-between">
                                <div className="flex items-start gap-3 flex-1">
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${selectedSubProject?.status === 'cloturé' ? 'bg-emerald-500 text-white' : selectedSubProject?.status === 'En cours' ? 'bg-blue-500 text-white' : selectedSubProject?.status === 'Dépassé' || selectedSubProject?.status === 'en retard' ? 'bg-red-500 text-white' : 'bg-purple-400 text-white'}`}>
                                        {selectedSubProject?.status === 'cloturé' ? '✓' : '📋'}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h2 className="text-sm font-bold text-gray-800 leading-tight line-clamp-2">
                                            {selectedSubProject.titre}
                                        </h2>
                                        <span className={`inline-block mt-1 text-[10px] font-medium px-2 py-0.5 rounded-full ${selectedSubProject?.status === 'cloturé' ? 'bg-emerald-100 text-emerald-700' : selectedSubProject?.status === 'En cours' ? 'bg-blue-100 text-blue-700' : selectedSubProject?.status === 'Dépassé' ? 'bg-red-100 text-red-700' : selectedSubProject?.status === 'en retard' ? 'bg-orange-100 text-orange-700' : 'bg-purple-100 text-purple-700'}`}>
                                            {selectedSubProject?.status?.charAt(0).toUpperCase() + selectedSubProject?.status?.slice(1)}
                                        </span>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    {hasAccess && (
                                        <button
                                            className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                            onClick={() => {
                                                setSelectedSubActivityId(selectedSubProject.id);
                                                setShowDeletePopup(true);
                                            }}
                                        >
                                            <FaRegTrashCan className="text-sm" />
                                        </button>
                                    )}
                                    <button
                                        onClick={closeDrawer}
                                        className="p-1.5 text-gray-400 hover:bg-gray-100 rounded-lg transition-colors"
                                    >
                                        <RxCross2 className="text-lg" />
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Corps du drawer - scrollable */}
                        <div className="flex-1 px-5 py-3 overflow-y-auto">
                            {/* Carte clôture si terminé */}
                            {selectedSubProject?.status === 'cloturé' && selectedSubProject.dateFinReel && (
                                <div className={`mb-3 p-2.5 rounded-lg ${new Date(selectedSubProject.dateFinReel) <= new Date(selectedSubProject.fin) ? 'bg-gradient-to-br from-emerald-50 to-green-50 border border-emerald-200' : 'bg-gradient-to-br from-orange-50 to-amber-50 border border-orange-200'}`}>
                                    <div className="flex items-center gap-2">
                                        <span className="text-sm">
                                            {new Date(selectedSubProject.dateFinReel) <= new Date(selectedSubProject.fin) ? '🎉' : '⏰'}
                                        </span>
                                        <span className="text-[11px] font-semibold text-gray-700">
                                            {new Date(selectedSubProject.dateFinReel) <= new Date(selectedSubProject.fin) ? 'Clôturée dans le délai' : 'Clôturée en retard'}
                                        </span>
                                        <span className={`ml-auto text-[9px] font-bold px-1.5 py-0.5 rounded-full ${new Date(selectedSubProject.dateFinReel) <= new Date(selectedSubProject.fin) ? 'bg-emerald-500 text-white' : 'bg-orange-500 text-white'}`}>
                                            {new Date(selectedSubProject.dateFinReel) <= new Date(selectedSubProject.fin) ? '✓ À temps' : `+${Math.ceil((new Date(selectedSubProject.dateFinReel).getTime() - new Date(selectedSubProject.fin).getTime()) / (1000 * 60 * 60 * 24))}j`}
                                        </span>
                                    </div>
                                </div>
                            )}

                            {/* Bouton clôturer en haut */}
                            {(selectedSubProject.status !== "cloturé" && selectedSubProject.status !== "À faire" && selectedSubProject.status !== "en retard" && canEdit) || (selectedSubProject.status === "cloturé" && canEdit && selectedSubProject?.agentValidateur?.length > 0 && selectedSubProject.agentValidateur[0]?.isValidate === false) ? (
                                <div className="mb-3">
                                    <ValidationSousActivity
                                        id={selectedSubProject.id}
                                        livrable={selectedSubProject.livrable}
                                        fin={selectedSubProject.fin}
                                        dateFinReel={selectedSubProject.dateFinReel}
                                    />
                                </div>
                            ) : selectedSubProject.status === "cloturé" ? (
                                <div className="flex items-center gap-2 py-1.5 px-3 bg-emerald-100 text-emerald-700 rounded-lg mb-3">
                                    <span className="text-xs">✓</span>
                                    <span className="text-[11px] font-medium">Sous-activité clôturée</span>
                                </div>
                            ) : null}

                            {/* Informations générales */}
                            <div className="bg-gray-50/80 rounded-lg p-2.5 mb-2">
                                <h4 className="text-[10px] font-semibold text-gray-500 uppercase tracking-wide mb-2">Informations</h4>
                                <div className="space-y-2">
                                    <div className="flex items-center text-xs">
                                        <PiUsersFour className="text-gray-400 w-4" />
                                        <span className="text-gray-500 ml-2 w-20">Division</span>
                                        <span className="text-gray-800 font-medium">{selectedSubProject?.responsable}</span>
                                    </div>
                                    {selectedSubProject?.autreService && (
                                        <div className="flex items-center text-xs">
                                            <PiUsersFour className="text-gray-400 w-4" />
                                            <span className="text-gray-500 ml-2 w-20">Autres</span>
                                            <span className="text-gray-800 font-medium">{selectedSubProject?.autreService}</span>
                                        </div>
                                    )}
                                    <div className="flex items-center text-xs">
                                        <IoLocationOutline className="text-gray-400 w-4" />
                                        <span className="text-gray-500 ml-2 w-20">Province</span>
                                        <span className="text-gray-800 font-medium">{selectedSubProject?.province}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Dates */}
                            <div className="bg-gray-50/80 rounded-lg p-2.5 mb-2">
                                <h4 className="text-[10px] font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Calendrier</h4>
                                <div className="space-y-2">
                                    <div className="flex items-center text-xs">
                                        <MdDateRange className="text-gray-400 w-4" />
                                        <span className="text-gray-500 ml-2 w-20">Début</span>
                                        <span className="text-gray-800 font-medium">{selectedSubProject?.debut ? formatDate(selectedSubProject.debut) : "-"}</span>
                                    </div>
                                    <div className="flex items-center text-xs">
                                        <MdDateRange className="text-gray-400 w-4" />
                                        <span className="text-gray-500 ml-2 w-20">Deadline</span>
                                        <span className="text-gray-800 font-medium">{selectedSubProject?.fin ? formatDate(selectedSubProject.fin) : "-"}</span>
                                    </div>
                                    {selectedSubProject?.status !== 'cloturé' && (
                                        <div className="flex items-center text-xs">
                                            <IoMdTime className="text-gray-400 w-4" />
                                            <span className="text-gray-500 ml-2 w-20">Restant</span>
                                            <span className={`font-medium px-2 py-0.5 rounded text-[10px] ${(() => {
                                                const days = dateDiff(new Date().toDateString(), selectedSubProject?.fin || "");
                                                if (days < 0) return "bg-red-100 text-red-700";
                                                if (days <= 7) return "bg-orange-100 text-orange-700";
                                                return "bg-emerald-100 text-emerald-700";
                                            })()}`}>
                                                {(() => {
                                                    const days = dateDiff(new Date().toDateString(), selectedSubProject?.fin || "");
                                                    if (days < 0) return `Dépassé de ${Math.abs(days)}j`;
                                                    return `${days} jour(s)`;
                                                })()}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Budget */}
                            <div className="bg-gray-50/80 rounded-lg p-2.5 mb-2">
                                <h4 className="text-[10px] font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Budget</h4>
                                <div className="grid grid-cols-3 gap-1.5">
                                    <div className="text-center p-1.5 bg-white rounded-md">
                                        <p className="text-[9px] text-gray-500">Planifié</p>
                                        <p className="text-[11px] font-bold text-gray-800">{new Intl.NumberFormat('fr-FR').format(selectedSubProject?.budget || 0)}$</p>
                                    </div>
                                    <div className="text-center p-1.5 bg-white rounded-md">
                                        <p className="text-[9px] text-gray-500">Consommé</p>
                                        <p className="text-[11px] font-bold text-blue-600">{new Intl.NumberFormat('fr-FR').format(selectedSubProject?.budgetConsomme || 0)}$</p>
                                    </div>
                                    <div className="text-center p-1.5 bg-white rounded-md">
                                        <p className="text-[9px] text-gray-500">Écart</p>
                                        <p className={`text-[11px] font-bold ${(selectedSubProject?.budget || 0) - (selectedSubProject?.budgetConsomme || 0) >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                                            {new Intl.NumberFormat('fr-FR').format((selectedSubProject?.budget || 0) - (selectedSubProject?.budgetConsomme || 0))}$
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Livrable */}
                            <div className="bg-gray-50/80 rounded-lg p-2.5 mb-2">
                                <h4 className="text-[10px] font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Livrable</h4>
                                <div className="space-y-2">
                                    <div className="flex items-center text-xs">
                                        <TbReportAnalytics className="text-gray-400 w-4" />
                                        <span className="text-gray-500 ml-2 w-20">Attendu</span>
                                        <span className="text-gray-800 font-medium">{selectedSubProject?.livrable?.livrable || "-"}</span>
                                    </div>
                                    <div className="flex items-center text-xs">
                                        <WiMoonAltThirdQuarter className="text-gray-400 w-4" />
                                        <span className="text-gray-500 ml-2 w-20">Type</span>
                                        <span className="text-gray-800 font-medium">{selectedSubProject?.livrable?.typelivrable || "-"}</span>
                                    </div>
                                </div>
                                {selectedSubProject.livrable?.livrablefileName && (
                                    <div
                                        className="mt-2 flex items-center gap-2 p-2 bg-red-50 rounded-lg cursor-pointer hover:bg-red-100 transition-colors"
                                        onClick={() => handleLivrableLink(selectedSubProject.livrable?.livrablefileName)}
                                    >
                                        <FaFilePdf className="text-lg text-red-500" />
                                        <div className="flex-1 min-w-0">
                                            <p className="text-[10px] font-medium text-gray-700 truncate">
                                                {selectedSubProject.livrable?.livrablefileName}
                                            </p>
                                            <p className="text-[9px] text-gray-500">Cliquez pour télécharger</p>
                                        </div>
                                    </div>
                                )}
                                {selectedSubProject.livrable?.dateLivraisonReelle && (
                                    <div className="mt-2 flex items-center gap-2 text-xs">
                                        <MdDateRange className="text-emerald-500 w-4" />
                                        <span className="text-gray-500">Livré le</span>
                                        <span className="text-emerald-600 font-medium">
                                            {new Date(selectedSubProject.livrable.dateLivraisonReelle).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                                        </span>
                                    </div>
                                )}
                            </div>

                            {/* Résultat attendu */}
                            {selectedSubProject?.resultat && (
                                <div className="bg-gray-50/80 rounded-lg p-2.5">
                                    <h4 className="text-[10px] font-semibold text-gray-500 uppercase tracking-wide mb-1">Résultat attendu</h4>
                                    <p className="text-[11px] text-gray-600 leading-relaxed">{selectedSubProject?.resultat}</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Delete Confirmation Popup */}
                    {showDeletePopup && (
                        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-[10000]">
                            <div className="bg-white rounded-xl p-5 w-[350px] shadow-2xl">
                                <div className="text-center mb-4">
                                    <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-3">
                                        <FaRegTrashCan className="text-red-500 text-lg" />
                                    </div>
                                    <h4 className="font-semibold text-gray-800 mb-1">Confirmer la suppression</h4>
                                    <p className="text-xs text-gray-500">Cette action est irréversible.</p>
                                </div>
                                <div className="flex gap-3">
                                    <button
                                        className="flex-1 py-2 text-sm font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                                        onClick={() => setShowDeletePopup(false)}
                                    >
                                        Annuler
                                    </button>
                                    <button
                                        className="flex-1 py-2 text-sm font-medium text-white bg-red-500 rounded-lg hover:bg-red-600 transition-colors"
                                        onClick={() => {
                                            handleDeleteSubProject(selectedSubActivityId);
                                            setShowDeletePopup(false);
                                        }}
                                    >
                                        Supprimer
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>,
                document.body
            )}
        </div>
    );
};

export default FlowBiteTab;
