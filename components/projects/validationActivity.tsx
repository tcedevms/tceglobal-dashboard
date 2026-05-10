"use client";

import { Button, Modal } from "flowbite-react";
import { useEffect, useState } from "react";
import { FaCheck } from "react-icons/fa6";
import ShowAlert from "./../swal";
import { updateActivity, sendNotification360, LivrableUpdate } from './../../lib/request';

// Configuration des URLs via variables d'environnement
const API_MAIN_URL = process.env.NEXT_PUBLIC_API_MAIN_URL || '';
const API_MAIN_PORT = process.env.NEXT_PUBLIC_API_MAIN_PORT || '';

const getMainApiUrl = (path: string): string => {
    const port = API_MAIN_PORT ? `:${API_MAIN_PORT}` : '';
    return `${API_MAIN_URL}${port}${path}`;
};

type SubActivityProps = {
    id: number;
    livrable: { id: number }; // Assuming the livrable object contains an `id` property
    isCompleted?: boolean; // Si l'activité est déjà terminée
    dateFin?: string; // Date de fin de l'activité pour vérifier l'année
};

const handleFileUpload = async (file: File) => {
    try {
        if (file) {
            const formData = new FormData();
            formData.append("file", file);

            const headers: HeadersInit = {};

            // Récupérer le token depuis localStorage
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
            console.log("File link", data);
            return data.url;
        }
    } catch (error) {
        console.log("Erreur lors de l'envoi du fichier:", error);
        throw error;
    }
};

const updateLivrable = async (livrableId: number, livrablefileName: string) => {
    try {
        const dateLivraisonReelle = new Date().toISOString().split('T')[0]; // Date actuelle au format YYYY-MM-DD

        // Utilisation de la fonction LivrableUpdate importée
        const data = await LivrableUpdate(livrableId, {
            livrablefileName,
            dateLivraisonReelle // Ajoutez cette propriété
        });

        console.log("Livrable updated:", data);
        return data;
    } catch (error) {
        console.log("Erreur lors de la mise à jour du livrable:", error);
        throw error;
    }
};


const mailToAgent = (recipient: string, userName: string, directionName: string) => ({
    to: recipient,
    subject: `Mise à jour Activité 360`,
    text: "Ceci est un mail envoyé par le système de notification 360",
    html: "360template.html",
    variables: {
        directeurCivilite: `Bonjour `,
        text: `
            Nous vous informons qu'une  activité relevant de la direction de ${directionName} a été cloturée par ${userName}.
            Merci de consulter le système pour prendre connaissance des modifications apportées.
            Cordialement,
            L'équipe 360.`,
    },
});
const ValidationActivity = ({ id, livrable, isCompleted = false }: SubActivityProps) => {
    const [openModal, setOpenModal] = useState(false);
    const [file, setFile] = useState<File | null>(null);
    const [isLoading, setIsLoading] = useState(false); // Loader state
    const [budgetConsomme, setBudgetConsomme] = useState<number | null>(null);
    const [nbre_ressource, setNbreRessource] = useState<number | null>(null);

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
            const usr = JSON.parse(localStorage.getItem("usr") || "");

            // Extraire les adresses e-mail
            const userEmail = usr.email; // Adresse e-mail de l'utilisateur
            const directeurEmail = usr.directeur.email ? usr.directeur.email : "360.notification@fonarev.cd"; // Adresse e-mail du directeur
            const suiviMail = "360.notification@fonarev.cd";

            // Créer le tableau des destinataires
            const recipients = [userEmail, directeurEmail, suiviMail];

            // Extraire les noms de l'utilisateur et de la direction
            const userName = `${usr.prenom} ${usr.nom}`; // Nom complet de l'utilisateur
            const directionName = usr.direction?.direction || "Direction inconnue"; // Nom de la direction
            if (budgetConsomme === null || budgetConsomme === undefined || !file || nbre_ressource === null) {
                ShowAlert(
                    "Erreur",
                    "Veuillez remplir toutes les informations avant de clôturer.",
                    "error"
                );
                return;
            }

            setIsLoading(true); // Start loader

            const fileUrl = await handleFileUpload(file);
            console.log("Fichier uploadé avec succès:", fileUrl);

            // Update the livrable
            if (livrable?.id) {
                await updateLivrable(livrable.id, fileUrl);
            } else {
                ShowAlert("Erreur", "Aucun livrable associé trouvé !", "error");
                return;
            }
            // Update the activity with the budget consumed, nbre_ressource and date_fin_reelle
            await updateActivity(id, {
                budgetConsomme,
                nbre_ressource,
                status: "Terminé",
                date_fin_reelle: new Date().toISOString().split('T')[0]
            });

            const emailPromises = recipients.map((recipient) =>
                sendNotification360(mailToAgent(recipient, userName, directionName))
            );

            // Attendre que tous les e-mails soient envoyés
            const emailResponses = await Promise.allSettled(emailPromises);
            emailResponses.forEach((response, index) => {
                if (response.status === 'fulfilled') {
                    console.log(`Email sent to ${recipients[index]}:`, response);
                } else {
                    console.log(`Failed to send email to ${recipients[index]}:`, response);
                }
            });
            ShowAlert(
                "Succès",
                "Activité clôturée avec succès !",
                "success"
            );
            setOpenModal(false);
        } catch (error) {
            console.log("Erreur lors de la clôture de l activité:", error);
            ShowAlert(
                "Erreur",
                "Une erreur s'est produite lors de la clôture. Veuillez réessayer.",
                "error"
            );
        } finally {
            setIsLoading(false); // Stop loader
        }
    };

    return (
        <>
            <div className="flex items-center gap-3">
                <button
                    onClick={() => !isCompleted && setOpenModal(true)}
                    disabled={isCompleted}
                    className={`flex items-center gap-2 text-xs font-medium px-4 py-2 rounded-lg shadow-sm transition-all duration-300 ${isCompleted
                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        : 'bg-secondary hover:bg-[#6a1b3d] text-white hover:shadow-md'
                        }`}
                >
                    <FaCheck className="text-sm" />
                    {isCompleted ? 'Activité terminée' : 'Terminer l\'activité'}
                </button>
                {!isCompleted && (
                    <span className="text-[10px] text-gray-500">
                        J-{remainingDays} {String(remainingHours).padStart(2, '0')}:{String(remainingMinutes).padStart(2, '0')}
                    </span>
                )}
            </div>

            <Modal dismissible show={openModal} onClose={() => setOpenModal(false)}>
                <Modal.Header>Clôturer l&apos;activité</Modal.Header>
                <Modal.Body>
                    <div className="space-y-6">
                        <h2 className="text-center dark:text-white">
                            Ces informations sont obligatoires pour clôturer l&apos;activité
                        </h2>
                        <div className="flex w-full flex-col">
                            <div className="flex flex-col w-full">
                                <label className="text-[14px] mb-2 dark:text-white">
                                    Budget réel consommé en USD ($)
                                </label>
                                <input
                                    type="number"
                                    name="budgetConsomme"
                                    value={budgetConsomme !== null && budgetConsomme !== undefined ? budgetConsomme : ""}
                                    onChange={(e) => setBudgetConsomme(Number(e.target.value) || 0)}
                                    placeholder="Renseigner le budget réel consommé"
                                    className="border border-[#464646] p-2 rounded-md outline-secondary"
                                />
                            </div>
                            <div className="flex flex-col w-full mt-4">
                                <label className="text-[14px] mb-2 dark:text-white">
                                    Nombre de ressources mobilisées
                                </label>
                                <input
                                    type="number"
                                    name="nbre_ressource"
                                    value={nbre_ressource !== null ? nbre_ressource : ""}
                                    onChange={(e) => setNbreRessource(Number(e.target.value) || 0)}
                                    placeholder="Nombre de ressources mobilisées"
                                    className="border border-[#464646] p-2 rounded-md outline-secondary"
                                />
                            </div>
                            <div className="flex flex-col w-full mt-4">
                                <label className="text-[14px] mb-2 dark:text-white">Rajouter le livrable</label>
                                <input
                                    type="file"
                                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                                    className="border border-[#464646] rounded-md outline-secondary dark:border-white dark:text-white"
                                />
                            </div>
                        </div>
                        {isLoading && (
                            <div className="text-center mt-4">
                                <span className="loader" />
                                <p className="dark:text-white">Traitement en cours...</p>
                            </div>
                        )}
                    </div>
                </Modal.Body>
                <Modal.Footer>
                    <button
                        onClick={handleCloturer}
                        className="bg-secondary px-4 py-2 text-white rounded-sm flex items-center"
                        disabled={isLoading}
                    >
                        {isLoading ? "Chargement..." : "Clôturer"}
                        <FaCheck className="ml-2" />
                    </button>
                    <Button color="gray" onClick={() => setOpenModal(false)}>
                        Annuler
                    </Button>
                </Modal.Footer>
            </Modal>
        </>
    );
};

export default ValidationActivity;