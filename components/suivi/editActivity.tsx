import { useEffect, useState } from "react";
import { updateActivity, sendNotification360, getDirections } from './../../lib/request';
import provincesData from './../../data/provinces.json';
import ShowAlert from "./../../components/swal";

type OptionType = {
    value: string;
    label: string;
};

const EditPopup = ({ details, onClose }) => {
    const [formData, setFormData] = useState({
        titre: details.titre || "",
        dateFin: details.dateFin || "",
        description: details.description || "",
        province: details.province || "",
        livrable: details.livrable?.livrable || "",
        budget: details.budget || "",
        typeLivrable: details.typeLivrable || "",
        otherTypeLivrable: "",
        direction: details.direction || "", // Initialisé avec la direction actuelle
    });
    const [directions, setDirections] = useState<{ direction: string }[]>([]);
    const [showOtherField, setShowOtherField] = useState(formData.typeLivrable === "autre");
    const [isLoading, setIsLoading] = useState(false);

    const provincesOptions: OptionType[] = Object.keys(provincesData).map(province => ({
        value: province,
        label: province,
    }));

    const livrableOptions: OptionType[] = [
        { value: "Support décisionnel", label: "Support décisionnel" },
        { value: "Rapport", label: "Rapport" },
        { value: "Bilan", label: "Bilan" },
        { value: "PV", label: "PV" },
        { value: "autre", label: "Autre" },
    ];

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
        if (name === "typeLivrable") {
            setShowOtherField(value === "autre");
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
                Nous vous informons qu'une activité relevant de la direction de ${directionName} a été mise à jour par ${userName}.
                Merci de consulter le système pour prendre connaissance des modifications apportées.
                Cordialement,
                L'équipe 360.`,
        },
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const usr = JSON.parse(localStorage.getItem("usr") || "");
            const userEmail = usr.email;
            const directeurEmail = usr.directeur.email ? usr.directeur.email : "360.notification@fonarev.cd"; // Adresse e-mail du directeur
            const suiviMail = "360.notification@fonarev.cd";
            const recipients = [userEmail, directeurEmail, suiviMail];
            const userName = `${usr.prenom} ${usr.nom}`;
            const directionName = usr.direction?.direction || "Direction inconnue";

            const filteredData = Object.entries(formData).reduce((acc, [key, value]) => {
                if (value !== "" && value !== null) {
                    acc[key] = value;
                }
                return acc;
            }, {});

            const updateResponse = await updateActivity(details.id, filteredData);
            if (updateResponse) {
                ShowAlert("Succès", "Activité mise à jour avec succès.", "success", false);

                const emailPromises = recipients.map((recipient) =>
                    sendNotification360(mailToAgent(recipient, userName, directionName))
                );

                const emailResponses = await Promise.allSettled(emailPromises);
                emailResponses.forEach((response, index) => {
                    if (response.status === 'fulfilled') {
                        console.log(`Email sent to ${recipients[index]}:`, response.value);
                    } else {
                        console.log(`Failed to send email to ${recipients[index]}:`, response.reason);
                    }
                });

                onClose();
            }
        } catch (error) {
            ShowAlert("Erreur", "Une erreur est survenue lors de la mise à jour.", "error");
            console.log("Erreur lors de la mise à jour de l'activité:", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        const fetchDirections = async () => {
            try {
                const data = await getDirections();
                setDirections(data || []);
            } catch (error) {
                console.log("Failed to fetch directions:", error);
            }
        };
        fetchDirections();
    }, []);

    return (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex justify-center items-center z-50 p-4">
            <div className="bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden">
                {/* Header */}
                <div className="bg-gradient-to-r from-primary/10 to-secondary/10 px-6 py-4 border-b border-gray-100">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center">
                            <span className="text-lg">✏️</span>
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-gray-800">Éditer l&apos;activité</h2>
                            <p className="text-xs text-gray-500">Modifier les informations de l&apos;activité</p>
                        </div>
                    </div>
                </div>

                {/* Body */}
                <form onSubmit={handleSubmit} className="overflow-y-auto max-h-[calc(90vh-140px)]">
                    <div className="p-6 space-y-4">
                        {/* Titre */}
                        <div>
                            <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                                Titre de l&apos;activité
                            </label>
                            <input
                                type="text"
                                name="titre"
                                value={formData.titre}
                                onChange={handleChange}
                                className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                            />
                        </div>

                        {/* Date et Direction en ligne */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                                    Date de fin
                                </label>
                                <input
                                    type="date"
                                    name="dateFin"
                                    value={formData.dateFin}
                                    onChange={handleChange}
                                    className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                                    Direction
                                </label>
                                <select
                                    name="direction"
                                    value={formData.direction}
                                    onChange={handleChange}
                                    className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                                >
                                    <option value="">Sélectionner...</option>
                                    {directions.map((direction: any, index) => (
                                        <option key={index} value={direction?.direction}>
                                            {direction?.direction}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Description */}
                        <div>
                            <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                                Description
                            </label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                rows={3}
                                className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all resize-none"
                            />
                        </div>

                        {/* Province et Type livrable en ligne */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                                    Province
                                </label>
                                <select
                                    name="province"
                                    value={formData.province}
                                    onChange={handleChange}
                                    className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                                >
                                    <option value="">Sélectionner...</option>
                                    {provincesOptions.map(option => (
                                        <option key={option.value} value={option.value}>
                                            {option.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                                    Type de Livrable
                                </label>
                                <select
                                    name="typeLivrable"
                                    value={formData.typeLivrable}
                                    onChange={handleChange}
                                    className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                                >
                                    <option value="">Sélectionner...</option>
                                    {livrableOptions.map(option => (
                                        <option key={option.value} value={option.value}>
                                            {option.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {showOtherField && (
                            <div>
                                <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                                    Précisez le type
                                </label>
                                <input
                                    type="text"
                                    name="otherTypeLivrable"
                                    value={formData.otherTypeLivrable}
                                    onChange={handleChange}
                                    placeholder="Type de livrable personnalisé"
                                    className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                                />
                            </div>
                        )}

                        {/* Livrable et Budget en ligne */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                                    Livrable
                                </label>
                                <input
                                    type="text"
                                    name="livrable"
                                    value={formData.livrable}
                                    onChange={handleChange}
                                    placeholder="Nom du livrable"
                                    className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                                    Budget ($)
                                </label>
                                <input
                                    type="number"
                                    name="budget"
                                    value={formData.budget}
                                    onChange={handleChange}
                                    placeholder="0"
                                    className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="px-6 py-4 bg-gray-50/80 border-t border-gray-100 flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                        >
                            Annuler
                        </button>
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="px-4 py-2 text-sm font-medium text-white bg-secondary hover:bg-secondary/90 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                        >
                            {isLoading ? (
                                <>
                                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                                    Sauvegarde...
                                </>
                            ) : (
                                'Enregistrer'
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EditPopup;