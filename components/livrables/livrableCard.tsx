"use client";
import React, { useState } from "react";
import { createPortal } from "react-dom";
import { FaCheck } from "react-icons/fa6";
import { HiOutlineClipboardDocumentList } from "react-icons/hi2";
import { IoTimeOutline } from "react-icons/io5";
import { FiChevronDown, FiX } from "react-icons/fi";
import { BsFileEarmarkPdfFill } from "react-icons/bs";
import { RxCross2 } from "react-icons/rx";
import { getFileLink, validateLivrable, updateLivrable } from "@/lib/request";
import { useControlAccessModuleAndPrivilege } from './../../lib/moduleVerifier';
import ShowAlert from './../swal'

interface LivrableCardProps {
    activityTitle: string;
    subactivities: any[];
    activityLivrable: string;
    onLivrableUpdate?: (livrableId: number, isValidate: boolean) => void;
}

const LivrableCard = ({ activityTitle, subactivities, activityLivrable }: LivrableCardProps) => {
    const [localSubactivities, setLocalSubactivities] = useState(subactivities);
    const [isExpanded, setIsExpanded] = useState(false);

    // Synchroniser localSubactivities quand subactivities change (ex: changement de filtre)
    React.useEffect(() => {
        setLocalSubactivities(subactivities);
    }, [subactivities]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isReturnModalOpen, setIsReturnModalOpen] = useState(false);
    const [comment, setComment] = useState("");
    const [loadingLivrableId, setLoadingLivrableId] = useState<number | null>(null);
    const [selectedLivrableId, setSelectedLivrableId] = useState<number | null>(null);
    const [returnMessage, setReturnMessage] = useState("");

    // Fonction pour déboguer agentValidateur
    const debugAgentValidateur = (livrable) => {
        console.log("=== Debug agentValidateur ===");
        console.log("Livrable ID:", livrable?.id);

        if (!livrable?.agentValidateur) {
            console.log("agentValidateur est undefined/null");
            return;
        }

        if (Array.isArray(livrable.agentValidateur)) {
            console.log("agentValidateur est un tableau de longueur:", livrable.agentValidateur.length);

            livrable.agentValidateur.forEach((validateur, index) => {
                console.log(`Validateur ${index + 1}:`, {
                    id: validateur?.id,
                    isValidate: validateur?.isValidate,
                    user: validateur?.user ? {
                        id: validateur.user.id,
                        nom: validateur.user.nom,
                        prenom: validateur.user.prenom
                    } : null,
                    date_signature: validateur?.date_signature
                });
            });
        } else {
            console.log("agentValidateur n'est pas un tableau:", livrable.agentValidateur);
        }
    };

    const toggleLivrables = () => {
        setIsExpanded(!isExpanded);
    };

    const handleLivrableLink = async (fileName: any) => {
        try {
            const link = await getFileLink(fileName);
            window.open(link?.src, "_blank");
        } catch (error) {
            console.log("Error fetching file link:", error);
        }
    };

    const handleOpenModal = (livrableId: any) => {
        setIsModalOpen(true);
        setSelectedLivrableId(livrableId);

        // Debug pour le livrable sélectionné
        const selectedLivrable = subactivities.find(
            (item: any) => item.livrable?.id === livrableId
        )?.livrable;

        if (selectedLivrable) {
            debugAgentValidateur(selectedLivrable);
        }
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setComment("");
    };

    const handleReturnLivrable = async () => {
        if (!selectedLivrableId) return;
        setLoadingLivrableId(selectedLivrableId);
        console.log("Invalidating livrable with ID:", selectedLivrableId);

        try {
            const userString = localStorage.getItem("usrI");
            if (!userString) {
                console.log("User ID not found in localStorage");
                ShowAlert("Erreur", "Une erreur est survenue lors de la mise à jour.", "error");
                setIsReturnModalOpen(true);
                return;
            }

            const user = JSON.parse(userString);
            const userId = user?.id;

            if (!userId) {
                console.log("User ID not found in localStorage");
                ShowAlert("Erreur", "Une erreur est survenue lors de la mise à jour.", "error");
                setIsReturnModalOpen(true);
                return;
            }

            const payload = {
                userId,
                livrableId: selectedLivrableId,
                isValidate: false,
                date_signature: new Date().toISOString(),
            };

            const response = await validateLivrable(payload);

            // --- Ajout de la mise à jour du livrable (qualité et statut) ---
            if (selectedLivrableId) {
                try {
                    const updatePayload = {
                        livrableQuality: 0,
                        status: "non-conforme",
                    };
                    await updateLivrable(selectedLivrableId, updatePayload);
                    console.log("Livrable mis à jour en conforme (qualité 1)");
                } catch (updateError) {
                    console.log("Erreur lors de la mise à jour du livrable en conforme :", updateError);
                }
            }
            // -------------------------------------------------------------

            if (response) {
                console.log("Livrable invalidated successfully:", response);
                // Mise à jour locale du statut
                setLocalSubactivities(prev => prev.map(item => {
                    if (item.livrable?.id === selectedLivrableId) {
                        return {
                            ...item,
                            livrable: {
                                ...item.livrable,
                                agentValidateur: [{ ...item.livrable?.agentValidateur?.[0], isValidate: false }]
                            }
                        };
                    }
                    return item;
                }));
                // Ne pas appeler onLivrableUpdate pour éviter le re-render du parent qui ferme les cards
                ShowAlert("Succès", "Livrable retourné avec succès.", "success");
            } else {
                console.log("Failed to invalidate livrable", response);
                ShowAlert("Error", "Echec lors du renvoi du livrable", "error");
                setIsReturnModalOpen(true);
            }
        } catch (error) {
            console.log("Error invalidating livrable:", error);
            ShowAlert("Error", "Une erreur s'est produite lors du renvoi du livrable", "error");
            setIsReturnModalOpen(true);
        } finally {
            setLoadingLivrableId(null);
        }

        handleCloseModal();
    };

    const handleValidateLivrable = async (livrableId: any) => {
        setLoadingLivrableId(livrableId);

        // Debug avant validation
        const livrableToValidate = subactivities.find(
            (item: any) => item.livrable?.id === livrableId
        )?.livrable;

        if (livrableToValidate) {
            debugAgentValidateur(livrableToValidate);
        }

        try {
            const userString = localStorage.getItem("usrI");
            if (!userString) {
                console.log("User ID not found in localStorage");
                setReturnMessage("Utilisateur non connecté ou données manquantes.");
                setIsReturnModalOpen(true);
                return;
            }

            const user = JSON.parse(userString);
            const userId = user?.id;

            if (!userId) {
                console.log("User ID not found in localStorage");
                ShowAlert("Error", "User ID not found in localStorage", "error");
                setIsReturnModalOpen(true);
                return;
            }

            const payload = {
                userId,
                livrableId,
                isValidate: true,
                date_signature: new Date().toISOString(),
            };

            const response = await validateLivrable(payload);

            // --- Ajout de la mise à jour du livrable (qualité et statut) ---
            if (livrableToValidate?.id) {
                try {
                    const updatePayload = {
                        livrableQuality: 1,
                        status: "conforme",
                    };
                    await updateLivrable(livrableToValidate.id, updatePayload);
                    console.log("Livrable mis à jour en non-conforme (qualité 0)");
                } catch (updateError) {
                    console.log("Erreur lors de la mise à jour du livrable en non-conforme :", updateError);
                }
            }
            // -------------------------------------------------------------

            if (response) {
                console.log("Livrable validated successfully:", response);
                // Mise à jour locale du statut
                setLocalSubactivities(prev => prev.map(item => {
                    if (item.livrable?.id === livrableId) {
                        return {
                            ...item,
                            livrable: {
                                ...item.livrable,
                                agentValidateur: [{ ...item.livrable?.agentValidateur?.[0], isValidate: true }]
                            }
                        };
                    }
                    return item;
                }));
                // Ne pas appeler onLivrableUpdate pour éviter le re-render du parent qui ferme les cards
                ShowAlert("Succès", "Livrable validé avec succès", "success");
            } else {
                console.log("Failed to validate livrable");
                ShowAlert("Error", "Erreur de validation du livrable.", "error");
                setIsReturnModalOpen(true);
            }
        } catch (error) {
            console.log("Error validating livrable:", error);
            setReturnMessage("Une erreur s'est produite lors de la validation du livrable.");
            setIsReturnModalOpen(true);
        } finally {
            setLoadingLivrableId(null);
        }
    };

    const formatDate = (dateString?: string): string => {
        if (!dateString) return "-";
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return "-";

        const options: Intl.DateTimeFormatOptions = {
            day: "numeric",
            month: "long",
            year: "numeric",
        };
        return `le ${date.toLocaleDateString("fr-FR", options)}`;
    };

    const hasAccess = useControlAccessModuleAndPrivilege("SUIVI ACTIVITE", "CONSULTER");

    return (
        <div className="bg-white/60 backdrop-blur-sm rounded-xl border border-gray-100/50 overflow-hidden transition-all duration-300 hover:shadow-sm">
            {/* Header */}
            <div
                className="px-4 py-3 flex justify-between items-center cursor-pointer hover:bg-gray-50/50 transition-colors"
                onClick={toggleLivrables}
            >
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                        <HiOutlineClipboardDocumentList className="text-white text-base" />
                    </div>
                    <div>
                        <h4 className="text-xs font-semibold text-gray-800 line-clamp-1">
                            {activityTitle}
                        </h4>
                        <p className="text-[10px] text-gray-500 line-clamp-1">{activityLivrable}</p>
                    </div>
                </div>
                <div className={`w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}>
                    <FiChevronDown className="text-sm text-gray-500" />
                </div>
            </div>

            {/* Content */}
            <div className={`overflow-hidden transition-all duration-300 ease-in-out ${isExpanded ? "max-h-[2000px]" : "max-h-0"}`}>
                {/* Table Header */}
                <div className="bg-gradient-to-r from-indigo-500 to-purple-600 px-4 py-2">
                    <div className="grid grid-cols-8 gap-2">
                        <div className="col-span-2">
                            <span className="text-[10px] font-semibold text-white/90 uppercase tracking-wide">Sous-activité</span>
                        </div>
                        <div className="text-center">
                            <span className="text-[10px] font-semibold text-white/90 uppercase tracking-wide">Statut</span>
                        </div>
                        <div className="text-center">
                            <span className="text-[10px] font-semibold text-white/90 uppercase tracking-wide">Attendue</span>
                        </div>
                        <div className="text-center">
                            <span className="text-[10px] font-semibold text-white/90 uppercase tracking-wide">Réelle</span>
                        </div>
                        <div className="text-center">
                            <span className="text-[10px] font-semibold text-white/90 uppercase tracking-wide">Validateur</span>
                        </div>
                        <div className="text-center">
                            <span className="text-[10px] font-semibold text-white/90 uppercase tracking-wide">Fichier</span>
                        </div>
                        <div className="text-center">
                            <span className="text-[10px] font-semibold text-white/90 uppercase tracking-wide">Actions</span>
                        </div>
                    </div>
                </div>

                {/* Table Body */}
                <div className="divide-y divide-gray-50">
                    {localSubactivities?.map((item: any, index: any) =>
                        item.livrable && (
                            <div key={index} className="grid grid-cols-8 gap-2 px-4 py-2.5 items-center hover:bg-gray-50/50 transition-colors">
                                <div className="col-span-2">
                                    <h4 className="text-[11px] font-medium text-gray-800 line-clamp-1">{item.titre}</h4>
                                    <p className="text-[10px] text-gray-500 line-clamp-1">{item.livrable?.livrable}</p>
                                </div>
                                <div className="flex justify-center">
                                    {item.livrable?.livrablefileName == null ? (
                                        <span className="text-[9px] font-medium bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">En attente</span>
                                    ) : Array.isArray(item.livrable?.agentValidateur) && item.livrable.agentValidateur[0]?.isValidate === true ? (
                                        <span className="text-[9px] font-medium bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">Conforme</span>
                                    ) : Array.isArray(item.livrable?.agentValidateur) && item.livrable.agentValidateur[0]?.isValidate === false ? (
                                        <span className="text-[9px] font-medium bg-red-100 text-red-700 px-2 py-0.5 rounded-full">Non conforme</span>
                                    ) : (
                                        <span className="text-[9px] font-medium bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">À valider</span>
                                    )}
                                </div>
                                <div className="text-center">
                                    <p className="text-[10px] text-gray-500">{formatDate(item.fin) || "-"}</p>
                                </div>
                                <div className="text-center">
                                    <p className="text-[10px] text-gray-500">{formatDate(item.dateFinReel) || "-"}</p>
                                </div>
                                <div className="text-center">
                                    <p className="text-[10px] text-gray-500 truncate">
                                        {item.livrable?.agentValidateur?.[0]?.user
                                            ? `${item.livrable.agentValidateur[0].user.nom ?? ""} ${item.livrable.agentValidateur[0].user.prenom ?? ""}`.trim() || "-"
                                            : "-"}
                                    </p>
                                </div>
                                <div className="flex justify-center">
                                    {item.livrable?.livrablefileName == null ? (
                                        <IoTimeOutline className="text-amber-400 text-sm" />
                                    ) : (
                                        <BsFileEarmarkPdfFill
                                            className="text-sm cursor-pointer text-red-500 hover:text-red-600 transition-colors"
                                            onClick={() => handleLivrableLink(item.livrable?.livrablefileName)}
                                        />
                                    )}
                                </div>
                                <div className="flex justify-center gap-2">
                                    {(item.livrable?.livrablefileName ?? "").length === 0 ? (
                                        <span className="text-[10px] text-gray-400">-</span>
                                    ) : (
                                        hasAccess && (
                                            <>
                                                <button
                                                    className="w-6 h-6 rounded-md bg-red-50 hover:bg-red-100 flex items-center justify-center transition-colors"
                                                    onClick={() => handleOpenModal(item.livrable?.id)}
                                                >
                                                    <RxCross2 className="text-xs text-red-500" />
                                                </button>
                                                {loadingLivrableId === item.livrable?.id ? (
                                                    <div className="w-6 h-6 flex items-center justify-center">
                                                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-emerald-500 border-t-transparent"></div>
                                                    </div>
                                                ) : (
                                                    <button
                                                        className="w-6 h-6 rounded-md bg-emerald-50 hover:bg-emerald-100 flex items-center justify-center transition-colors"
                                                        onClick={() => handleValidateLivrable(item.livrable?.id)}
                                                        disabled={loadingLivrableId !== null}
                                                    >
                                                        <FaCheck className="text-xs text-emerald-500" />
                                                    </button>
                                                )}
                                            </>
                                        )
                                    )}
                                </div>
                            </div>
                        )
                    )}
                </div>
            </div>

            {/* Modal Retourner livrable - Z80 avec createPortal */}
            {isModalOpen && typeof document !== 'undefined' && createPortal(
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex justify-center items-center z-[9999]">
                    <div className="bg-white rounded-xl w-[400px] overflow-hidden shadow-2xl">
                        {/* Header */}
                        <div className="px-5 py-4 border-b border-gray-100 bg-gradient-to-r from-red-50 to-orange-50">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-9 h-9 rounded-lg bg-red-500/10 flex items-center justify-center">
                                        <RxCross2 className="text-red-600 text-lg" />
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-bold text-gray-800">Retourner le livrable</h3>
                                        <p className="text-[10px] text-gray-500">Indiquez la raison du retour</p>
                                    </div>
                                </div>
                                <button
                                    onClick={handleCloseModal}
                                    className="p-1.5 text-gray-400 hover:bg-gray-100 rounded-lg transition-colors"
                                >
                                    <FiX className="text-lg" />
                                </button>
                            </div>
                        </div>

                        {/* Body */}
                        <div className="px-5 py-4">
                            <label className="text-[11px] font-medium text-gray-600 mb-1.5 block">Commentaire</label>
                            <textarea
                                className="w-full text-xs bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500/50 transition-all resize-none"
                                rows={4}
                                placeholder="Ajoutez un commentaire expliquant le retour..."
                                value={comment}
                                onChange={(e) => setComment(e.target.value)}
                            />
                        </div>

                        {/* Footer */}
                        <div className="px-5 py-3 border-t border-gray-100 bg-gray-50/50 flex justify-end gap-2">
                            <button
                                className="px-4 py-2 text-xs font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                                onClick={handleCloseModal}
                            >
                                Annuler
                            </button>
                            <button
                                className="px-4 py-2 text-xs font-medium text-white bg-red-500 rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50 flex items-center gap-1.5"
                                onClick={handleReturnLivrable}
                                disabled={loadingLivrableId !== null}
                            >
                                {loadingLivrableId === selectedLivrableId ? (
                                    <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                ) : (
                                    <RxCross2 className="text-xs" />
                                )}
                                Retourner
                            </button>
                        </div>
                    </div>
                </div>,
                document.body
            )}

            {/* Modal Résultat - Z80 avec createPortal */}
            {isReturnModalOpen && typeof document !== 'undefined' && createPortal(
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex justify-center items-center z-[9999]">
                    <div className="bg-white rounded-xl w-[350px] overflow-hidden shadow-2xl">
                        <div className="px-5 py-6 text-center">
                            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                                <HiOutlineClipboardDocumentList className="text-blue-600 text-xl" />
                            </div>
                            <h4 className="text-sm font-bold text-gray-800 mb-2">Résultat de l&apos;opération</h4>
                            <p className="text-xs text-gray-500">{returnMessage}</p>
                        </div>
                        <div className="px-5 py-3 border-t border-gray-100 bg-gray-50/50 flex justify-center">
                            <button
                                className="px-6 py-2 text-xs font-medium text-white bg-indigo-500 rounded-lg hover:bg-indigo-600 transition-colors"
                                onClick={() => setIsReturnModalOpen(false)}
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

export default LivrableCard;