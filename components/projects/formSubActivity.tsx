"use client";
import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { useForm, Controller } from "react-hook-form";
import Select from "react-select";
import { getDivisions, createSubActivity, updateActivity, sendNotification360 } from './../../lib/request';
import provincesData from './../../data/provinces.json';
import { FiPlus, FiX } from "react-icons/fi";
import { useHasAnyRoleGlobal } from "@/lib/moduleVerifier";

type OptionType = {
    value: string;
    label: string;
};

const SubActivityTab = () => {
    const [activityId, setActivityId] = useState<number | null>(null);
    const [typeLivrable, setTypeLivrable] = useState("");
    const [openModal, setOpenModal] = useState(false);
    const [divisions, setDivisions] = useState([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const isDirecteur = useHasAnyRoleGlobal(["DIRECTEUR"]);
    const provinces = provincesData;

    useEffect(() => {
        const currentUrl = window.location.pathname;
        const lastSegment = currentUrl.split('/').pop();
        const parsedActivityId = parseInt(lastSegment || "", 10);
        setActivityId(parsedActivityId);
    }, []);

    const provincesOptions: any = Object.keys(provinces).map(province => ({
        value: province,
        label: province,
    }));

    const divisionOptions: any = divisions.map((item: any) => ({
        value: item.division,
        label: item.division,
    }));

    const { control, handleSubmit, register, formState: { errors } } = useForm({
        defaultValues: {
            activityId: activityId,
            titre: '',
            responsable: '',
            fin: '',
            status: 'En attente',
            budget: '',
            debut: '',
            resultat: '',
            province: [],
            livrable: '',
            typelivrable: '',
            autreService: '',
        }
    });

    useEffect(() => {
        const fetchDivisions = async () => {
            try {
                const data = await getDivisions();
                setDivisions(data);
            } catch (error) {
                console.log("Erreur lors de la récupération des divisions :", error);
            }
        };
        fetchDivisions();
    }, []);

    const formatDate = (date: string) => {
        const parsedDate = new Date(date);
        if (!isNaN(parsedDate.getTime())) {
            return parsedDate.toISOString().split('T')[0];
        }
        return '';
    };

    const mailToAgent = (recipient: string, userName: string, directionName: string) => ({
        to: recipient,
        subject: "Mise à jour Activité 360",
        text: "Ceci est un mail envoyé par le système de notification 360",
        html: "360template.html",
        variables: {
            directeurCivilite: "Bonjour ",
            text: `Nous vous informons qu'une activité relevant de la direction de ${directionName} a été créée par ${userName}. Merci de consulter le système pour prendre connaissance des modifications apportées. Cordialement, L'équipe 360.`,
        },
    });

    const onSubmit = async (data: any) => {
        setIsSubmitting(true);
        try {
            const usr = JSON.parse(localStorage.getItem("usr") || "");
            const userEmail = usr.email;
            const directeurEmail = usr.directeur.email ? usr.directeur.email : "360.notification@fonarev.cd";
            const suiviMail = "360.notification@fonarev.cd";
            const recipients = [userEmail, directeurEmail, suiviMail];
            const userName = `${usr.prenom} ${usr.nom}`;
            const directionName = usr.direction?.direction || "Direction inconnue";

            const parsedBudget = parseFloat(data.budget);
            const parsedActivityId = activityId;
            if (isNaN(parsedBudget)) {
                throw new Error("Le budget doit être un nombre valide.");
            }

            const userId = "1";
            if (!userId) {
                throw new Error("L'ID utilisateur est manquant dans le localStorage.");
            }

            const provinceString = data.province
                .map((province: OptionType) => province.value)
                .join('; ');

            const debutFormatted = formatDate(data.debut);
            const finFormatted = formatDate(data.fin);

            const payload = {
                ...data,
                userId: parseInt(userId, 10),
                budget: parsedBudget,
                province: provinceString,
                activityId: parsedActivityId,
                debut: debutFormatted,
                fin: finFormatted,
            };

            const response = await createSubActivity(payload);

            if (response && response.ok) {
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

                const updatePayload = { etat: "En attente" };
                if (!parsedActivityId) {
                    throw new Error("L'ID de l'activité est manquant.");
                }

                const updateResponse = await updateActivity(parsedActivityId, updatePayload);

                if (updateResponse && updateResponse.ok) {
                    window.location.reload();
                    setOpenModal(false);
                }
            }
        } catch (error) {
            console.log("Erreur dans le processus de soumission :", error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <>
            <div className="flex items-center gap-2">
                <button
                    onClick={isDirecteur ? undefined : () => setOpenModal(true)}
                    disabled={isDirecteur}
                    className={`flex items-center gap-1.5 px-3 py-1.5 text-white text-xs font-medium rounded-lg transition-all ${isDirecteur
                        ? 'bg-gray-300 cursor-not-allowed'
                        : 'bg-secondary hover:bg-secondary/90'
                        }`}
                >
                    <FiPlus className="text-sm" />
                    Ajouter
                </button>
                {isDirecteur && (
                    <span className="text-[10px] text-gray-500">
                        Création indisponible durant cette période
                    </span>
                )}
            </div>

            {openModal && typeof document !== 'undefined' && createPortal(
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex justify-center items-center z-[9999]">
                    <div className="bg-white rounded-xl w-[600px] max-h-[90vh] overflow-hidden shadow-2xl">
                        <div className="px-5 py-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-slate-50">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-9 h-9 rounded-lg bg-secondary/10 flex items-center justify-center">
                                        <FiPlus className="text-secondary text-lg" />
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-bold text-gray-800">Nouvelle sous-activité</h3>
                                        <p className="text-[10px] text-gray-500">Remplissez les informations ci-dessous</p>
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

                        <div className="px-5 py-4 max-h-[60vh] overflow-y-auto">
                            <form onSubmit={handleSubmit(onSubmit)} id="subActivityForm">
                                <div className="grid grid-cols-2 gap-3 mb-3">
                                    <div>
                                        <label className="text-[11px] font-medium text-gray-600 mb-1 block">Titre *</label>
                                        <input
                                            className="w-full text-xs bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all"
                                            placeholder="Titre de la sous-activité"
                                            {...register("titre", { required: "Le titre est requis" })}
                                        />
                                        {errors.titre && <p className="text-[10px] text-red-500 mt-0.5">{errors.titre.message}</p>}
                                    </div>
                                    <div>
                                        <label className="text-[11px] font-medium text-gray-600 mb-1 block">Résultat attendu *</label>
                                        <input
                                            className="w-full text-xs bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all"
                                            placeholder="Résultat attendu"
                                            {...register("resultat", { required: "Le résultat est requis" })}
                                        />
                                        {errors.resultat && <p className="text-[10px] text-red-500 mt-0.5">{errors.resultat.message}</p>}
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-3 mb-3">
                                    <div>
                                        <label className="text-[11px] font-medium text-gray-600 mb-1 block">Province(s) *</label>
                                        <Controller
                                            name="province"
                                            control={control}
                                            rules={{ required: "Sélectionnez au moins une province" }}
                                            render={({ field }) => (
                                                <Select
                                                    {...field}
                                                    isMulti
                                                    options={provincesOptions}
                                                    placeholder="Sélectionner..."
                                                    className="react-select-container text-xs"
                                                    classNamePrefix="react-select"
                                                    styles={{
                                                        control: (base) => ({
                                                            ...base,
                                                            minHeight: '34px',
                                                            fontSize: '12px',
                                                            borderColor: '#e5e7eb',
                                                            backgroundColor: '#f9fafb',
                                                            borderRadius: '8px',
                                                        }),
                                                        valueContainer: (base) => ({
                                                            ...base,
                                                            padding: '0 8px',
                                                        }),
                                                        multiValue: (base) => ({
                                                            ...base,
                                                            backgroundColor: '#e0e7ff',
                                                            borderRadius: '4px',
                                                        }),
                                                    }}
                                                />
                                            )}
                                        />
                                        {errors.province && <p className="text-[10px] text-red-500 mt-0.5">{errors.province.message}</p>}
                                    </div>
                                    <div>
                                        <label className="text-[11px] font-medium text-gray-600 mb-1 block">Division responsable *</label>
                                        <select
                                            {...register("responsable", { required: "Sélectionnez une division" })}
                                            className="w-full text-xs bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all"
                                        >
                                            <option value="">Sélectionner...</option>
                                            {divisions?.map((division: any, index) => (
                                                <option key={index} value={division?.division}>
                                                    {division?.division}
                                                </option>
                                            ))}
                                        </select>
                                        {errors.responsable && <p className="text-[10px] text-red-500 mt-0.5">{errors.responsable.message}</p>}
                                    </div>
                                </div>

                                <div className="mb-3">
                                    <label className="text-[11px] font-medium text-gray-600 mb-1 block">Autres divisions à impliquer</label>
                                    <Controller
                                        name="autreService"
                                        control={control}
                                        render={({ field: { onChange, value, ...restField } }) => (
                                            <Select
                                                {...restField}
                                                isMulti
                                                value={divisionOptions.filter((option: OptionType) =>
                                                    value ? value.split(";").includes(option.value) : false
                                                )}
                                                options={divisionOptions}
                                                placeholder="Sélectionner..."
                                                className="react-select-container text-xs"
                                                classNamePrefix="react-select"
                                                styles={{
                                                    control: (base) => ({
                                                        ...base,
                                                        minHeight: '34px',
                                                        fontSize: '12px',
                                                        borderColor: '#e5e7eb',
                                                        backgroundColor: '#f9fafb',
                                                        borderRadius: '8px',
                                                    }),
                                                    valueContainer: (base) => ({
                                                        ...base,
                                                        padding: '0 8px',
                                                    }),
                                                    multiValue: (base) => ({
                                                        ...base,
                                                        backgroundColor: '#e0e7ff',
                                                        borderRadius: '4px',
                                                    }),
                                                }}
                                                onChange={(selectedOptions) => {
                                                    const selectedValues = selectedOptions.map((option: OptionType) => option.value);
                                                    onChange(selectedValues.join(";"));
                                                }}
                                            />
                                        )}
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-3 mb-3">
                                    <div>
                                        <label className="text-[11px] font-medium text-gray-600 mb-1 block">Date de début *</label>
                                        <input
                                            type="date"
                                            className="w-full text-xs bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all"
                                            {...register("debut", { required: "La date de début est requise" })}
                                        />
                                        {errors.debut && <p className="text-[10px] text-red-500 mt-0.5">{errors.debut.message}</p>}
                                    </div>
                                    <div>
                                        <label className="text-[11px] font-medium text-gray-600 mb-1 block">Date de fin *</label>
                                        <input
                                            type="date"
                                            className="w-full text-xs bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all"
                                            {...register("fin", { required: "La date de fin est requise" })}
                                        />
                                        {errors.fin && <p className="text-[10px] text-red-500 mt-0.5">{errors.fin.message}</p>}
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-3 mb-3">
                                    <div>
                                        <label className="text-[11px] font-medium text-gray-600 mb-1 block">Budget (USD) *</label>
                                        <input
                                            type="number"
                                            className="w-full text-xs bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all"
                                            placeholder="0"
                                            {...register("budget", { required: "Le budget est requis" })}
                                        />
                                        {errors.budget && <p className="text-[10px] text-red-500 mt-0.5">{errors.budget.message}</p>}
                                    </div>
                                    <div>
                                        <label className="text-[11px] font-medium text-gray-600 mb-1 block">Livrable attendu *</label>
                                        <input
                                            className="w-full text-xs bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all"
                                            placeholder="Description du livrable"
                                            {...register("livrable", { required: "Le livrable est requis" })}
                                        />
                                        {errors.livrable && <p className="text-[10px] text-red-500 mt-0.5">{errors.livrable.message}</p>}
                                    </div>
                                </div>

                                <div className="mb-3">
                                    <label className="text-[11px] font-medium text-gray-600 mb-1 block">Type de livrable *</label>
                                    <select
                                        {...register("typelivrable", { required: "Le type livrable est requis" })}
                                        className="w-full text-xs bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all"
                                        onChange={(e) => setTypeLivrable(e.target.value)}
                                    >
                                        <option value="">Sélectionner...</option>
                                        <option value="Rapport">📄 Rapport</option>
                                        <option value="Prestation">🛠️ Prestation</option>
                                        <option value="Produit">📦 Produit</option>
                                        <option value="Autre">📝 Autre</option>
                                    </select>
                                    {typeLivrable === "Autre" && (
                                        <input
                                            type="text"
                                            {...register("typelivrable", { required: "Précisez le type" })}
                                            placeholder="Précisez le type de livrable"
                                            className="w-full text-xs bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 mt-2 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all"
                                        />
                                    )}
                                    {errors.typelivrable && <p className="text-[10px] text-red-500 mt-0.5">{errors.typelivrable.message}</p>}
                                </div>
                            </form>
                        </div>

                        <div className="px-5 py-3 border-t border-gray-100 bg-gray-50/50 flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setOpenModal(false)}
                                className="px-4 py-2 text-xs font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                            >
                                Annuler
                            </button>
                            <button
                                type="submit"
                                form="subActivityForm"
                                disabled={isSubmitting}
                                className="px-4 py-2 text-xs font-medium text-white bg-secondary rounded-lg hover:bg-secondary/90 transition-colors disabled:opacity-50 flex items-center gap-1.5"
                            >
                                {isSubmitting ? (
                                    <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                ) : (
                                    <FiPlus className="text-sm" />
                                )}
                                Créer la sous-activité
                            </button>
                        </div>
                    </div>
                </div>,
                document.body
            )}
        </>
    );
}

export default SubActivityTab;
