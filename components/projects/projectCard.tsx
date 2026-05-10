"use client";

import React, { useState, useEffect } from "react";
import { FaTasks, FaTrash } from "react-icons/fa";
import ProgressBar from "./../../components/progressBar";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { updateActivity, deleteActivity } from "./../../lib/request";
// Modal Flowbite supprimé - utilisation d'un modal custom Z80

type SubActivity = {
    status: string;
    dateDebut: string;
    dateFin: string;
};

type ProjectCardProps = {
    etat: string;
    titre: string;
    description: string;
    direction: string;
    budget: string | number;
    dateDebut: string;
    dateFin: string;
    duration: number;
    draftKey: number;
    subactivities: SubActivity[];
};

const ProjectCard: React.FC<ProjectCardProps> = ({
    titre,
    direction,
    budget,
    dateDebut,
    dateFin,
    duration,
    draftKey,
    subactivities,
    etat,
}) => {
    const pathname = usePathname();
    const [isModalOpen, setIsModalOpen] = useState(false); // Modal visibility state
    const [deleting, setDeleting] = useState(false); // State to track deletion process
    const [deleted, setDeleted] = useState(false); // State to track card deletion for animation

    const truncateText = (text: string, maxLength: number) => {
        return text.length > maxLength ? text.substring(0, maxLength) + "..." : text;
    };

    const formatDate = (dateString: string): string => {
        const options: Intl.DateTimeFormatOptions = {
            day: "numeric",
            month: "long",
            year: "numeric",
        };
        return new Date(dateString).toLocaleDateString("fr-FR", options);
    };

    const formatBudget = (amount: string | number): string => {
        return new Intl.NumberFormat("fr-FR", {
            style: "decimal",
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(Number(amount));
    };

    const calculateProgress = () => {
        // Si pas de sous-activités, vérifier le statut de l'activité elle-même
        if (subactivities.length === 0) {
            const normalizedEtat = etat?.toLowerCase()?.trim();
            // Si l'activité est terminée/clôturée, progression = 100%
            if (normalizedEtat === "terminé" || normalizedEtat === "termine" || normalizedEtat === "cloturé" || normalizedEtat === "cloture") {
                return 100;
            }
            return 0;
        }

        const closedSubactivities = subactivities.filter(
            (subactivity) => subactivity.status === "cloturé" || subactivity.status === "en retard"
        ).length;
        return (closedSubactivities / subactivities.length) * 100;
    };

    const progressPercentage = calculateProgress();
    const subActivitiesLength = subactivities.length

    const determineAndUpdateStatus = async () => {
        // Ne pas mettre à jour automatiquement si pas de sous-activités
        // Le status sera géré manuellement via le bouton "Terminer l'activité"
        if (subactivities.length === 0) {
            return;
        }

        const today = new Date();
        let status = "";

        const hasOngoing = subactivities.some(
            (sub) => new Date(sub.dateDebut) <= today && new Date(sub.dateFin) >= today
        );

        // Ne pas mettre "Terminé" automatiquement basé sur les dates
        // Terminé ne peut être défini que si toutes les sous-activités ont une dateFinReel
        const allPending = subactivities.every((sub) => new Date(sub.dateDebut) > today);

        if (hasOngoing) {
            status = "En cours";
        } else if (allPending) {
            status = "Programmé";
        }
        // Note: "Terminé" n'est plus mis automatiquement ici

        if (status) {
            try {
                const response = await updateActivity(draftKey, { status });
                console.log(`Statut mis à jour avec succès : ${status}`, response);
            } catch (error) {
                console.log("Erreur lors de la mise à jour du statut :", error);
            }
        }
    };

    useEffect(() => {
        determineAndUpdateStatus();
    }, [subactivities]);

    // Function to handle delete
    const handleDelete = async (e: React.MouseEvent) => {
        e.preventDefault(); // Prevent navigation
        try {
            setDeleting(true); // Set to true to show animation during deletion
            const result: any = await deleteActivity(draftKey);
            console.log('results from delete', result)
            if (result.ok) {
                setDeleted(true); // Trigger the animation of card removal
                setIsModalOpen(false); // Close modal
            } else {
                console.log("Failed to delete activity", result.error);
            }
        } catch (error) {
            console.log("Error deleting activity:", error);
        } finally {
            setDeleting(false); // Reset loading state
        }
    };

    const isValidationPage = pathname.includes("validation-des-activites");

    return (
        <Link
            href={
                isValidationPage
                    ? `/validation-des-activites/${draftKey}`
                    : `/suivi-des-activites/${draftKey}`
            }
            className={`w-full group relative ${deleted ? "transform translate-x-full opacity-0" : ""} transition-all duration-500 ease-in-out`}
        >
            <div className={`w-full p-3 transition duration-300 ease-in-out cursor-pointer flex items-center justify-between relative ${isValidationPage
                ? "hover:bg-white/5 border-b border-white/5"
                : "border rounded-md bg-white shadow-sm hover:shadow-md hover:-translate-y-1 my-1.5"
                }`}>
                <div className={`flex items-center ${isValidationPage ? 'w-[35%]' : 'w-2/6'}`}>
                    <div className="flex items-center">
                        <div className={`p-1.5 text-white text-sm inline-block rounded-lg mr-2 ${isValidationPage ? 'bg-gradient-to-br from-amber-500 to-orange-600' : 'bg-pink-300'}`}>
                            <FaTasks />
                        </div>
                    </div>
                    <div>
                        <h2 className={`font-semibold text-[11px] my-0 ${isValidationPage ? 'text-white' : 'text-gray-700'}`}>
                            {truncateText(titre, 70)} <br></br> <span className={`font-normal italic text-[10px] ${isValidationPage ? 'text-gray-400' : 'text-gray-500'}`}>{subActivitiesLength} sous activités</span>
                        </h2>
                    </div>
                </div>
                {pathname !== "/" && (
                    <div className={isValidationPage ? "w-[15%]" : "w-1/6"}>
                        <p className={`text-[11px] text-center ${isValidationPage ? 'text-gray-300' : 'text-gray-600'}`}> {direction} </p>
                    </div>
                )}
                <div className={isValidationPage ? "w-[15%]" : "w-1/6 mx-1"}>
                    <p className={`text-[10px] text-center ${isValidationPage ? 'text-gray-400' : 'text-gray-600'}`}>
                        Du <strong className={isValidationPage ? 'text-gray-300' : ''}> {formatDate(dateDebut)}</strong> au <strong className={isValidationPage ? 'text-gray-300' : ''}>{formatDate(dateFin)}</strong>
                    </p>
                </div>
                <div className={`${isValidationPage ? 'w-[10%]' : 'w-1/6'} px-1 flex items-center justify-center`}>
                    <p
                        className={`text-[10px] ${isValidationPage ? 'w-full' : 'w-3/4'} text-center py-0.5 px-1 text-white rounded ${duration > 7
                            ? "bg-emerald-500"
                            : duration > 1
                                ? "bg-amber-500"
                                : "bg-red-500"
                            }`}
                    >
                        {duration < 0
                            ? `Dépassé ${Math.abs(duration)}j`
                            : `${duration}j restants`}
                    </p>
                </div>
                {pathname !== "/" && (
                    <div className={`${isValidationPage ? 'w-[12%]' : 'w-1/6'} px-1 flex items-center justify-center`}>
                        <p className={`text-[10px] py-0.5 px-1 rounded ${isValidationPage ? 'w-full' : 'w-3/4'} text-center ${isValidationPage ? 'bg-white/10 text-emerald-400' : 'bg-orange-50 text-gray-700'}`}>
                            {formatBudget(budget)} USD
                        </p>
                    </div>
                )}

                {pathname !== "validation-des-activites" && pathname !== "/" && (
                    <div className="w-1/6">
                        <ProgressBar progressLevel={progressPercentage} />
                        <span className="text-[10px] text-gray-600">{progressPercentage.toFixed(0)}%</span>
                    </div>
                )}

                {(pathname.includes("validation-des-activites") || pathname === "/") && (
                    <div className={`${isValidationPage ? 'w-[13%]' : 'w-1/6'} px-1 flex items-center justify-center`}>
                        <span
                            className={`py-0.5 px-2 text-[10px] rounded-full font-medium ${etat === "retourné" || etat === "Retourné"
                                ? "bg-red-500/20 text-red-400 border border-red-500/30"
                                : isValidationPage
                                    ? "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                                    : "bg-gray-200 text-gray-700"
                                }`}
                        >
                            {etat === "En attente"
                                ? "En attente"
                                : etat.charAt(0).toUpperCase() + etat.slice(1).toLowerCase()}
                        </span>
                    </div>
                )}


                {pathname.includes("validation-des-activites") && (
                    <div className="absolute top-2 right-2 hidden group-hover:block">
                        <button
                            className="p-1.5 bg-red-500/20 text-red-400 border border-red-500/30 rounded-lg hover:bg-red-500/30 transition duration-300 ease-in-out text-xs"
                            onClick={(e) => {
                                e.preventDefault();
                                setIsModalOpen(true);
                            }}
                        >
                            <FaTrash />
                        </button>
                    </div>
                )}

                {/* Modal de confirmation Z80 */}
                {isModalOpen && (
                    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 backdrop-blur-md" onClick={(e) => { e.preventDefault(); setIsModalOpen(false); }}>
                        <div className="bg-gradient-to-br from-[#1e1e2f] via-[#252538] to-[#1e1e2f] rounded-2xl p-6 w-[380px] border border-white/10 shadow-2xl" onClick={(e) => e.stopPropagation()}>
                            <div className="text-center mb-5">
                                <div className="w-14 h-14 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4 border border-red-500/30">
                                    <FaTrash className="text-red-400 text-lg" />
                                </div>
                                <h4 className="font-bold text-white text-base mb-1">Confirmer la suppression</h4>
                                <p className="text-xs text-gray-400">Cette action est irréversible. L&apos;activité sera définitivement supprimée.</p>
                            </div>
                            <div className="flex gap-3">
                                <button
                                    className="flex-1 py-2.5 text-sm font-medium text-gray-300 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        setIsModalOpen(false);
                                    }}
                                >
                                    Annuler
                                </button>
                                <button
                                    className={`flex-1 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-red-500 to-red-600 rounded-xl hover:from-red-600 hover:to-red-700 transition-all shadow-lg shadow-red-500/20 ${deleting ? "opacity-50 cursor-not-allowed" : ""}`}
                                    onClick={handleDelete}
                                    disabled={deleting}
                                >
                                    {deleting ? "Suppression..." : "Supprimer"}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </Link>
    );
};

export default ProjectCard;
