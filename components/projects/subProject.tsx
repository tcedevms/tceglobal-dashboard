import React, { useState, useEffect } from 'react';
import { CiCircleCheck } from "react-icons/ci";
import { MdEdit } from "react-icons/md";
import EditSubTask from './../../components/subProjetEdit';
import { updateSubActivity, sendNotification360 } from './../../lib/request';
import { FaCircleCheck } from "react-icons/fa6";
import { useControlAccessModuleAndPrivilege } from './../../lib/moduleVerifier';
import ShowAlert from "./../swal";

type SubProjectCardProps = {
    titre: string;
    responsable: string;
    status: string;
    id: number;
    debut: string;
    budget: number;
    fin: string;
    canEdit: boolean,
    province: any
    livrable: string
    typelivrable: any
    autreService: any
};

const SubProject: React.FC<SubProjectCardProps> = ({ id, titre, responsable, status, debut, budget, fin, province, livrable, typelivrable, autreService }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({
        titre,
        responsable,
        status,
        debut,
        budget,
        fin,
        province,
        livrable,
        typelivrable,
        autreService,
    });
    const [initialFormData] = useState({ ...formData });

    useEffect(() => {
        // Ne pas mettre à jour le statut si c'est déjà "en retard" ou "cloturé"
        if (status === "en retard" || status === "cloturé") {
            return;
        }

        // Determine and update the status dynamically based on dates
        const today = new Date();
        const debutDate = new Date(debut);
        const finDate = new Date(fin);

        let newStatus = status;

        if (debutDate > today) {
            newStatus = "À faire";
        } else if (debutDate <= today && finDate >= today) {
            newStatus = "En cours";
        } else if (finDate < today) {
            newStatus = "Dépassé";
        }

        if (newStatus !== status) {
            const activityId: any = extractActivityIdFromUrl();
            // Envoyer uniquement le statut
            updateSubActivity(id, activityId, { status: newStatus })
                .then(() => console.log('Status updated successfully'))
                .catch((error) => console.log('Error updating status:', error));
        }
    }, [debut, fin, status, id]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        const newValue = name === 'budget' ? parseFloat(value) || 0 : value;
        setFormData({ ...formData, [name]: newValue });
    };

    // const openModal = () => setIsModalOpen(true);
    const closeModal = () => setIsModalOpen(false);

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

    const getModifiedFields = (currentData, initialData) => {
        const modifiedFields = {};

        Object.keys(currentData).forEach((key) => {
            if (currentData[key] !== initialData[key]) {
                modifiedFields[key] = currentData[key];
            }
        });

        return modifiedFields;
    };

    const mailToAgent = (recipient: string, userName: string, directionName: string) => ({
        to: recipient,
        subject: `Mise à jour Activité 360`,
        text: "Ceci est un mail envoyé par le système de notification 360",
        html: "360template.html",
        variables: {
            directeurCivilite: `Bonjour `,
            text: `
                Nous vous informons qu'une sous activité relevant de la direction de ${directionName} a été modifiée par ${userName}.
                Merci de consulter le système pour prendre connaissance des modifications apportées.
                Cordialement,
                L'équipe 360.`,
        },
    });

    const handleUpdate = async () => {
        try {
            // Vérifier si l'utilisateur est connecté
            const usrString = localStorage.getItem("usr");
            if (!usrString) {
                await ShowAlert(
                    "Erreur",
                    `vous n'avez pas ce droit`,
                    "error",
                    false
                );
                return; // Sortir de la fonction si l'utilisateur n'est pas connecté
            }

            const usr = JSON.parse(usrString);

            // Extraire les adresses e-mail
            const userEmail = usr.email; // Adresse e-mail de l'utilisateur
            const directeurEmail = usr.directeur.email ? usr.directeur.email : "360.notification@fonarev.cd"; // Adresse e-mail du directeur
            const suiviMail = "360.notification@fonarev.cd";

            // Créer le tableau des destinataires
            const recipients = [userEmail, directeurEmail, suiviMail];

            // Extraire les noms de l'utilisateur et de la direction
            const userName = `${usr.prenom} ${usr.nom}`; // Nom complet de l'utilisateur
            const directionName = usr.direction?.direction || "Direction inconnue"; // Nom de la direction
            const activityId: any = extractActivityIdFromUrl();

            // Obtenir uniquement les champs modifiés
            const modifiedFields = getModifiedFields(formData, initialFormData);

            // Envoyer uniquement les champs modifiés
            const reponse = await updateSubActivity(id, activityId, modifiedFields);
            console.log('Update response maj', reponse);

            const emailPromises = recipients.map((recipient) =>
                sendNotification360(mailToAgent(recipient, userName, directionName))
            );

            // Attendre que tous les e-mails soient envoyés
            const emailResponses = await Promise.allSettled(emailPromises);
            emailResponses.forEach((response, index) => {
                if (response.status === 'fulfilled') {
                    console.log(`Email sent to ${recipients[index]}:`, response.value);
                } else {
                    console.log(`Failed to send email to ${recipients[index]}:`, response.reason);
                }
            });

            closeModal();
        } catch (error) {
            console.log('Error updating sub-activity:', error);
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case "À faire":
                return "bg-purple-100 text-purple-700";
            case "En cours":
                return "bg-blue-100 text-blue-700";
            case "Dépassé":
                return "bg-red-100 text-red-700";
            case "en retard":
                return "bg-orange-100 text-orange-700";
            case "cloturé":
                return "bg-green-300 text-emerald-700";
            default:
                return "bg-gray-100 text-gray-600";
        }
    };

    const getIcon = (status: string) => {
        if (status === "cloturé") {
            return <FaCircleCheck className="text-emerald-500 text-sm" />;
        }
        if (status === "en retard") {
            return <FaCircleCheck className="text-orange-500 text-sm" />;
        }
        return <CiCircleCheck className="text-gray-400 text-sm" />;
    };

    const formatShortDate = (dateString: string) => {
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return "-";
        return new Intl.DateTimeFormat('fr-FR', {
            day: '2-digit',
            month: 'short',
        }).format(date);
    };

    const hasAccess = useControlAccessModuleAndPrivilege("DASHBOARD", "CONSULTER");

    return (
        <div className="flex items-center px-4 py-3 hover:bg-gray-50/80 transition-colors duration-200 group relative">
            {/* Icône statut */}
            <div className="w-[5%] flex justify-center">
                {getIcon(status)}
            </div>

            {/* Titre */}
            <div className="w-[28%] pr-4">
                <p className="text-sm text-gray-800 font-medium truncate">{titre}</p>
            </div>

            {/* Division */}
            <div className="w-[22%] pl-2 pr-2">
                <p className="text-xs text-gray-500 truncate">{responsable}</p>
            </div>

            {/* Statut */}
            <div className="w-[15%] flex justify-center">
                <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${getStatusColor(status)}`}>
                    {status}
                </span>
            </div>

            {/* Deadline */}
            <div className="w-[15%] text-center">
                <span className="text-xs text-gray-500">{formatShortDate(fin)}</span>
            </div>

            {/* Budget */}
            <div className="w-[15%] text-right pr-2">
                <span className="text-xs font-medium text-gray-700">{budget.toLocaleString()} $</span>
            </div>

            {/* Bouton éditer - visible uniquement pour les utilisateurs avec privilège CONSULTER */}
            {hasAccess && (
                <MdEdit
                    onClick={(e) => {
                        e.stopPropagation();
                        setIsModalOpen(true);
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 text-gray-400 hover:text-primary cursor-pointer"
                />
            )}

            {(isModalOpen && hasAccess) && (
                <EditSubTask
                    closeModal={closeModal}
                    handleChange={handleChange}
                    handleUpdate={handleUpdate}
                    formData={formData}
                />
            )}
        </div>
    );
};

export default SubProject;