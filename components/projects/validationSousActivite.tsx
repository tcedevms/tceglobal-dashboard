"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { FaCheck } from "react-icons/fa6";
import { FiX, FiUpload, FiDollarSign, FiUsers } from "react-icons/fi";
import ShowAlert from "./../swal";
import { updateSubActivity, sendNotification360, LivrableUpdate } from './../../lib/request';

// Configuration des URLs via variables d'environnement
const API_MAIN_URL = process.env.NEXT_PUBLIC_API_MAIN_URL || '';
const API_MAIN_PORT = process.env.NEXT_PUBLIC_API_MAIN_PORT || '';

const getMainApiUrl = (path: string): string => {
    const port = API_MAIN_PORT ? `:${API_MAIN_PORT}` : '';
    return `${API_MAIN_URL}${port}${path}`;
};

type SubActivityProps = {
    id: number;
    livrable: { id: number };
    fin: string;
    dateFinReel: string;
};

const handleFileUpload = async (file: File) => {
    try {
        if (file) {
            const formData = new FormData();
            formData.append("file", file);

            const headers: HeadersInit = {};
            const tkn = localStorage.getItem("tkn");
            if (tkn) {
                headers["Authorization"] = `Bearer ${tkn}`;
            }

            const resp = await fetch(getMainApiUrl('/minio/files/upload'), {
                method: "post",
                headers,
                body: formData,
            });

            if (!resp.ok) {
                throw new Error(`Failed to upload file: ${resp.statusText}`);
            }

            const data = await resp.json();
            return data.url;
        }
    } catch (error) {
        console.log("Erreur lors de l'envoi du fichier:", error);
        throw error;
    }
};

const updateLivrable = async (livrableId: number, livrablefileName: string) => {
    try {
        const dateLivraisonReelle = new Date().toISOString().split('T')[0];
        const data = await LivrableUpdate(livrableId, {
            livrablefileName,
            dateLivraisonReelle
        });
        return data;
    } catch (error) {
        console.log("Erreur lors de la mise à jour du livrable:", error);
        throw error;
    }
};

const extractActivityIdFromUrl = (): number | null => {
    try {
        const parts = window.location.pathname.split("/");
        const activityId = parts[parts.length - 1];
        return Number(activityId) || null;
    } catch (error) {
        console.log("Erreur lors de l'extraction de l'ID d'activité:", error);
        return null;
    }
};

const mailToAgent = (recipient: string, userName: string, directionName: string) => ({
    to: recipient,
    subject: `Mise à jour Activité 360`,
    text: "Ceci est un mail envoyé par le système de notification 360",
    html: "360template.html",
    variables: {
        directeurCivilite: `Bonjour `,
        text: `Nous vous informons qu'une sous activité relevant de la direction de ${directionName} a été cloturée par ${userName}. Merci de consulter le système pour prendre connaissance des modifications apportées. Cordialement, L'équipe 360.`,
    },
});

const ValidationSousActivity = ({ id, livrable, fin }: SubActivityProps) => {
    const [openModal, setOpenModal] = useState(false);
    const [file, setFile] = useState<File | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [budgetConsomme, setBudgetConsomme] = useState<number | null>(null);
    const [nbre_ressource, setnbre_ressource] = useState<number | null>(null);

    const [deadline] = useState(() => Date.now() + 7 * 24 * 60 * 60 * 1000);
    const [now, setNow] = useState(Date.now());

    useEffect(() => {
        const id = window.setInterval(() => setNow(Date.now()), 1000);
        return () => window.clearInterval(id);
    }, []);

    const remainingMs = Math.max(0, deadline - now);
    const remainingDays = Math.floor(remainingMs / (24 * 60 * 60 * 1000));
    const remainingHours = Math.floor((remainingMs % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
    const remainingMinutes = Math.floor((remainingMs % (60 * 60 * 1000)) / (60 * 1000));

    const handleCloturer = async () => {
        try {
            const usr = JSON.parse(localStorage.getItem("usr") || "{}");
            const userEmail = usr?.email || "";
            const directeurEmail = usr?.directeur?.email || "360.notification@fonarev.cd";
            const suiviMail = "360.notification@fonarev.cd";

            // Filtrer les emails vides et éviter les doublons
            const recipients = [...new Set([userEmail, directeurEmail, suiviMail].filter(email => email && email.trim() !== ""))];

            const userName = `${usr?.prenom || ""} ${usr?.nom || ""}`.trim() || "Utilisateur";
            const directionName = usr?.direction?.direction || "Direction inconnue";

            if (budgetConsomme === null || budgetConsomme === undefined || !file || nbre_ressource === null) {
                ShowAlert("Erreur", "Veuillez remplir toutes les informations avant de clôturer.", "error");
                return;
            }

            setIsLoading(true);

            const fileUrl = await handleFileUpload(file);

            if (livrable?.id) {
                await updateLivrable(livrable.id, fileUrl);
            } else {
                ShowAlert("Erreur", "Aucun livrable associé trouvé !", "error");
                return;
            }

            const activityId = extractActivityIdFromUrl();
            if (!activityId) {
                ShowAlert("Erreur", "Impossible d'extraire l'ID de l'activité depuis l'URL.", "error");
                return;
            }

            const dateFinReel = new Date().toISOString().split('T')[0];
            const dateFinReelObj = new Date(dateFinReel);
            const dateFinPrevueObj = new Date(fin);

            let status = "cloturé";
            if (dateFinReelObj > dateFinPrevueObj) {
                status = "en retard";
            }

            await updateSubActivity(id, activityId, {
                budgetConsomme,
                nbre_ressource,
                status,
                dateFinReel
            });

            const emailPromises = recipients.map((recipient) =>
                sendNotification360(mailToAgent(recipient, userName, directionName))
            );

            await Promise.allSettled(emailPromises);

            ShowAlert("Succès", "Sous-activité clôturée avec succès !", "success");
            setOpenModal(false);
        } catch (error) {
            console.log("Erreur lors de la clôture de la sous-activité:", error);
            ShowAlert("Erreur", "Une erreur s'est produite lors de la clôture. Veuillez réessayer.", "error");
        } finally {
            setIsLoading(false);
        }
    };

    const modalContent = (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex justify-center items-center z-[9999]">
            <div className="bg-white rounded-xl w-[480px] max-h-[90vh] overflow-hidden shadow-2xl">
                {/* Header */}
                <div className="px-5 py-4 border-b border-gray-100 bg-gradient-to-r from-emerald-50 to-green-50">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                                <FaCheck className="text-emerald-600 text-lg" />
                            </div>
                            <div>
                                <h3 className="text-sm font-bold text-gray-800">Clôturer la sous-activité</h3>
                                <p className="text-[10px] text-gray-500">Renseignez les informations de clôture</p>
                            </div>
                        </div>
                        <button
                            onClick={() => setOpenModal(false)}
                            className="p-1.5 text-gray-400 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                            <FiX className="text-lg" />
                        </button>
                    </div>
                </div>

                {/* Body */}
                <div className="px-5 py-4">
                    <div className="bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mb-4">
                        <p className="text-[11px] text-amber-700 font-medium">
                            ⚠️ Ces informations sont obligatoires pour clôturer la sous-activité
                        </p>
                    </div>

                    <div className="space-y-4">
                        {/* Budget consommé */}
                        <div>
                            <label className="text-[11px] font-medium text-gray-600 mb-1.5 flex items-center gap-1.5">
                                <FiDollarSign className="text-gray-400" />
                                Budget réel consommé (USD) *
                            </label>
                            <input
                                type="number"
                                name="budgetConsomme"
                                value={budgetConsomme !== null && budgetConsomme !== undefined ? budgetConsomme : ""}
                                onChange={(e) => setBudgetConsomme(Number(e.target.value) || 0)}
                                placeholder="Ex: 5000"
                                className="w-full text-xs bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/50 transition-all"
                            />
                        </div>

                        {/* Nombre de ressources */}
                        <div>
                            <label className="text-[11px] font-medium text-gray-600 mb-1.5 flex items-center gap-1.5">
                                <FiUsers className="text-gray-400" />
                                Nombre de ressources mobilisées *
                            </label>
                            <input
                                type="number"
                                name="nbre_ressource"
                                value={nbre_ressource !== null ? nbre_ressource : ""}
                                onChange={(e) => setnbre_ressource(Number(e.target.value) || 0)}
                                placeholder="Ex: 10"
                                className="w-full text-xs bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/50 transition-all"
                            />
                        </div>

                        {/* Upload livrable */}
                        <div>
                            <label className="text-[11px] font-medium text-gray-600 mb-1.5 flex items-center gap-1.5">
                                <FiUpload className="text-gray-400" />
                                Livrable (fichier) *
                            </label>
                            <div className="relative">
                                <input
                                    type="file"
                                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                                    className="w-full text-xs bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/50 transition-all file:mr-3 file:py-1 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-medium file:bg-emerald-50 file:text-emerald-600 hover:file:bg-emerald-100"
                                />
                            </div>
                            {file && (
                                <p className="text-[10px] text-emerald-600 mt-1 flex items-center gap-1">
                                    <FaCheck className="text-[8px]" />
                                    {file.name}
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Loading state */}
                    {isLoading && (
                        <div className="mt-4 bg-blue-50 border border-blue-200 rounded-lg px-3 py-3 flex items-center gap-3">
                            <div className="w-5 h-5 border-2 border-blue-300 border-t-blue-600 rounded-full animate-spin" />
                            <p className="text-xs text-blue-700 font-medium">Traitement en cours...</p>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="px-5 py-3 border-t border-gray-100 bg-gray-50/50 flex justify-end gap-2">
                    <button
                        type="button"
                        onClick={() => setOpenModal(false)}
                        className="px-4 py-2 text-xs font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                        Annuler
                    </button>
                    <button
                        type="button"
                        onClick={handleCloturer}
                        disabled={isLoading}
                        className="px-4 py-2 text-xs font-medium text-white bg-secondary rounded-lg hover:bg-emerald-700 transition-colors disabled:opacity-50 flex items-center gap-1.5"
                    >
                        {isLoading ? (
                            <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                            <FaCheck className="text-[10px]" />
                        )}
                        Clôturer la sous-activité
                    </button>
                </div>
            </div>
        </div>
    );

    return (
        <>
            <div className="flex items-center gap-2">
                <button
                    onClick={() => setOpenModal(true)}
                    className="flex items-center gap-1.5 bg-secondary hover:bg-[#6a1b3d] text-white text-xs font-medium px-3 py-1.5 rounded-lg transition-all duration-200"
                >
                    <FaCheck className="text-[10px]" />
                    Clôturer
                </button>
                <span className="text-[10px] text-gray-500">
                    J-{remainingDays} {String(remainingHours).padStart(2, '0')}:{String(remainingMinutes).padStart(2, '0')}
                </span>
            </div>

            {openModal && (
                typeof document !== 'undefined'
                    ? createPortal(modalContent, document.body)
                    : modalContent
            )}
        </>
    );
};

export default ValidationSousActivity;
