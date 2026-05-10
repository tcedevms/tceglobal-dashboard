"use client";

import React, { useState, useEffect } from "react";
import { FaTasks, FaChevronDown, FaChevronUp } from "react-icons/fa";
import { usePathname } from "next/navigation";
import { updateActivity, deleteActivity } from "./../../lib/request";
import { Modal } from "flowbite-react"; // Assuming you are using Flowbite
import ProgressBar from './../../components/progressBar';

type SubActivity = {
    titre: string;
    debut: string;
    fin: string;
    status: string;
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
    status: string;
    dateFinReel: string;
    subactivities: SubActivity[];
};

const ProjectCardDashboard: React.FC<ProjectCardProps> = ({
    titre,
    draftKey,
    subactivities,
    etat,
}) => {
    const pathname = usePathname();
    const [isModalOpen, setIsModalOpen] = useState(false); // Modal visibility state
    const [deleting, setDeleting] = useState(false); // State to track deletion process
    const [deleted, setDeleted] = useState(false); // State to track card deletion for animation
    const [isExpanded, setIsExpanded] = useState(false); // State to manage accordion expansion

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

    const subActivitiesLength = subactivities.length;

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
    const determineAndUpdateStatus = async () => {
        const today = new Date();
        let status = "";

        const hasOngoing = subactivities.some(
            (sub) => new Date(sub.debut) <= today && new Date(sub.fin) >= today
        );

        const allFinished = subactivities.every((sub) => new Date(sub.fin) < today);

        const allPending = subactivities.every((sub) => new Date(sub.debut) > today);

        if (hasOngoing) {
            status = "En cours";
        } else if (allFinished) {
            status = "Terminé";
        } else if (allPending) {
            status = "Programmé";
        }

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

    const handleDelete = async (e: React.MouseEvent) => {
        e.preventDefault(); // Prevent navigation
        try {
            setDeleting(true); // Set to true to show animation during deletion
            const result: any = await deleteActivity(draftKey);
            console.log('results from delete', result);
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

    const toggleAccordion = (e: React.MouseEvent) => {
        e.preventDefault(); // Prevent navigation
        setIsExpanded(!isExpanded); // Toggle accordion state
    };

    return (
        <div
            className={`w-full group relative ${deleted ? "transform translate-x-full opacity-0" : ""} transition-all duration-500 ease-in-out`}
        >
            <div
                className="border w-full rounded-lg bg-white p-4 shadow-lg hover:shadow-xl hover:-translate-y-2 transition duration-300 ease-in-out cursor-pointer my-2 flex items-center justify-between relative"
                onClick={toggleAccordion} // Toggle accordion on click
            >
                <div className="flex items-center w-3/6">
                    <div className="flex items-center">
                        <div className="p-2 text-white text-[20px] inline-block bg-pink-300 rounded-xl mr-2">
                            <FaTasks />
                        </div>
                    </div>
                    <div>
                        <h2 className="font-semibold text-[12px] my-0 text-[#282624] ">
                            {truncateText(titre, 90)} <br></br> <span className="font-normal italic mt-4">{subActivitiesLength} sous activités</span>
                        </h2>
                    </div>
                </div>
                <div className="flex justify-between w-3/6 items-center ml-5">
                    {(pathname.includes("validation-des-activites") || pathname === "/") && (
                        <>
                            <div className=" w-2/6 h-2">
                                <ProgressBar progressLevel={progressPercentage} />
                            </div>
                            <div className=" w-&/6 h-2">
                                {progressPercentage.toFixed(0)}%
                            </div>
                        </>
                    )}

                    <div className="w-1/6 px-2 flex items-center justify-center">
                        {isExpanded ? <FaChevronUp /> : <FaChevronDown />}
                    </div>
                </div>
            </div>

            {isExpanded && (
                <div className="w-full mt-2 pl-8 dark:text-white">
                    <h3 className="font-semibold text-sm mb-2">Sous-activités :</h3>
                    <ul className="list-disc pl-5">
                        {subactivities.map((subactivity, index) => {
                            let statusColor = "bg-gray-300"; // Couleur par défaut

                            if (subactivity.status.toLowerCase() === "en cours") {
                                statusColor = "bg-blue-500 text-white";
                            } else if (["programmé", "à faire"].includes(subactivity.status.toLowerCase())) {
                                statusColor = "bg-secondary text-white"; // Secondary
                            } else if (subactivity.status.toLowerCase() === "cloturé") {
                                statusColor = "bg-green-500 text-white";
                            } else if (subactivity.status.toLowerCase() === "dépassé") {
                                statusColor = "bg-red-500 text-white";
                            }

                            return (
                                <li key={index} className="text-sm mb-1 grid grid-cols-5 items-start gap-x-4">
                                    <span className="col-span-2 mb-1">
                                        <strong className="mr-2">{index + 1}. </strong>{subactivity.titre}
                                    </span>
                                    <span className="flex items-center">du {formatDate(subactivity.debut)}</span>
                                    <span className="flex items-center">au {formatDate(subactivity.fin)}</span>
                                    <span className={`flex items-center justify-center px-2 py-1 rounded ${statusColor}`}>
                                        {subactivity.status}
                                    </span>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            )}

            <Modal show={isModalOpen} onClose={() => setIsModalOpen(false)}>
                <Modal.Header>Confirmer la suppression</Modal.Header>
                <Modal.Body>
                    <p>Êtes-vous sûr de vouloir supprimer cette activité ?</p>
                </Modal.Body>
                <Modal.Footer>
                    <button
                        className="bg-gray-500 text-white px-4 py-2 rounded-md"
                        onClick={(e) => {
                            e.preventDefault(); // Empêche la navigation
                            setIsModalOpen(false); // Ouvre la modal
                        }}
                    >
                        Annuler
                    </button>
                    <button
                        className={`bg-red-500 text-white px-4 py-2 rounded-md ${deleting ? "opacity-50 cursor-not-allowed" : ""
                            }`}
                        onClick={handleDelete}
                        disabled={deleting} // Disable button during deletion
                    >
                        {deleting ? "Suppression..." : "Supprimer"}
                    </button>
                </Modal.Footer>
            </Modal>
        </div>
    );
};

export default ProjectCardDashboard;