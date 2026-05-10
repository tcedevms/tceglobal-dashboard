"use client";
import { FaArrowRight, FaArrowLeft } from "react-icons/fa6";
import { FiPlus } from "react-icons/fi";
import { useState, useMemo, useCallback, useEffect } from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { createActivity } from "./../lib/request";
import Toast from './../components/toast'
import provincesData from './../data/provinces.json'
import dynamic from 'next/dynamic';
import { MdDelete } from "react-icons/md";
import ModalValidationActivity from './../components/suivi/modalValidationActivity'
import { Modal } from "flowbite-react"; // Assuming you are using Flowbite
import FileImporter from './FileImporter';
import { useHasAnyRoleGlobal } from "@/lib/moduleVerifier";




interface SubActivity {
    titre: string;
    resultat?: string;
    province?: string;
    responsable?: string;
    debut?: string;
    fin?: string;
    indicateur?: string;
    budget?: number;
    livrable?: string;
    userId?: number;
    autreService?: string;
    typelivrable: string;

}
type OptionType = {
    value: string;
    label: string;
};

interface ActivityData {
    titre: string;
    description: string;
    province: string;
    livrable: string;
    responsable: string;
    dateDebut: string;
    dateFin: string;
    status: string;
    direction: string;
    userId: number;
    resultat: string;
    typelivrable: string;
    subactivities: SubActivity[];
    budget: any
}
type Direction = {
    // Ajoutez les propriétés attendues des objets ici
    id: number;
    direction: string;
    directionGeneraleId: number
};

type Division = {
    // Ajoutez les propriétés attendues des objets ici
    id: number;
    division: string;
    directionId: number;
}

type SidebarProps = {
    directions: Direction[];
    divisions: Division[];
};

export default function Sidebar({ directions, divisions }: SidebarProps) {
    const Select = dynamic(() => import('react-select'), { ssr: false });
    const [showSidebar, setShowSidebar] = useState(false);
    const [step, setStep] = useState(1); // Main step tracker
    const [subStep, setSubStep] = useState(0); // Sub-activity step tracker
    const [subActivities, setSubActivities] = useState<SubActivity[]>([]);

    const isDirecteur = useHasAnyRoleGlobal(["DIRECTEUR"]);

    // Persistance locale du formulaire
    const LOCAL_STORAGE_KEY = "draftActivityForm";

    // Place useForm AVANT tout hook qui utilise setValue
    const {
        register,
        handleSubmit,
        formState: { errors },
        reset,
        trigger,
        setValue,
        getValues
    } = useForm<ActivityData>(); // UNIQUE déclaration des hooks useForm


    // Charger les données sauvegardées au montage
    useEffect(() => {
        const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                // Pré-remplir les champs principaux
                if (parsed.main) {
                    Object.entries(parsed.main).forEach(([key, value]) => {
                        setValue(key as keyof ActivityData, value);
                    });
                }
                // Pré-remplir les sous-activités
                if (parsed.subActivities) {
                    setSubActivities(parsed.subActivities);
                }
            } catch {
                // Si erreur, ignorer et ne rien pré-remplir
            }
        }
    }, [setValue]);

    // Sauvegarder à chaque changement de champs principaux ou sous-activités
    useEffect(() => {
        // Pour éviter une boucle infinie, on utilise getValues() à l'intérieur du useEffect
        const main = getValues();
        localStorage.setItem(
            LOCAL_STORAGE_KEY,
            JSON.stringify({ main, subActivities })
        );
    }, [subActivities, getValues]);

    const [showPopup, setShowPopup] = useState(false);
    const [showToast, setShowToast] = useState(false)
    const [toastType, setToastType] = useState("")
    const [toastMessage, setToastMessage] = useState("")
    const [otherPayload, setOtherPayload] = useState({})
    const [isOther, setIsOther] = useState(false); // État pour détecter si "Autre" est sélectionné
    const [isModalOpen, setIsModalOpen] = useState(false); // Modal visibility state
    const [autreValue, setAutreValue] = useState(false); // State for tracking if "Autre" is selected
    const [refreshKey, setRefreshKey] = useState(0); // Pour forcer le re-render après import
    const provinces = provincesData;


    // Déclare updateSubActivity avec useCallback AVANT les hooks qui l'utilisent
    const updateSubActivity = useCallback((index: number, field: keyof SubActivity, value: any) => {
        const updated: any = [...subActivities];
        updated[index][field] = value;
        setSubActivities(updated);
    }, [subActivities]);

    // Génère les options pour Select (provincesOptions et divisionOptions)
    const provincesOptions = useMemo(() => {
        if (Array.isArray(provinces)) {
            return provinces.map((province: any) => ({ value: province.nom, label: province.nom }));
        } else if (typeof provinces === 'object' && provinces !== null) {
            return Object.keys(provinces).map((province: string) => ({ value: province, label: province }));
        }
        return [];
    }, [provinces]);

    const divisionOptions = useMemo(
        () => divisions?.map((division: any) => ({ value: division.division, label: division.division })),
        [divisions]
    );
    // Styles pour Select
    const selectControlStyles = useMemo(() => ({
        control: (base: any) => ({
            ...base,
            borderColor: '#515151',
            height: '40px',
            width: '100%'
        })
    }), []);
    // Callbacks pour Select
    const handleProvinceChange = useCallback((selected: any) => {
        const values = (selected as OptionType[]).map(item => item.value).join(';');
        setValue("province", values);
    }, [setValue]);
    const handleDivisionChange = useCallback((selected: any) => {
        const values = (selected as OptionType[]).map(item => item.value).join(';');
        updateSubActivity(subStep, "autreService", values);
    }, [subStep, updateSubActivity]);
    const handleSubActivityProvinceChange = useCallback((selected: any) => {
        const values = (selected as OptionType[]).map(item => item.value).join(';');
        updateSubActivity(subStep, "province", values);
    }, [subStep, updateSubActivity]);



    const handleClose = () => {
        console.log("Toast fermé !");
    }
    const handleTypeChange = (event) => {
        const value = event.target.value;
        setIsOther(value === "Autre");
    };
    console.log("divisions", divisions)

    const onSubmit: SubmitHandler<ActivityData> = async (data) => {
        // Nettoyage du localStorage après soumission réussie
        localStorage.removeItem(LOCAL_STORAGE_KEY);
        // const storedUser = localStorage.getItem("usr");
        // const user: any = 1;
        if (subActivities.length === 0) {
            setShowPopup(true); // Affiche le popup
            return; // Arrête l'exécution de la fonction
        } else {
            try {
                const completeData = {
                    ...data,
                    subactivities: subActivities,
                    userId: 1
                };
                console.log("Payload envoyé :", completeData);
                const response = await createActivity(completeData);

                if (response?.ok) {
                    setShowToast(true);
                    if (response?.ok) {
                        setShowToast(true); // Affiche le toast
                        setToastType("success");
                        setToastMessage("Activité créée avec succès")
                        setTimeout(() => {
                            setShowSidebar(false);
                            setStep(1); // Réinitialise l'étape à 1
                            reset(); // Réinitialise le formulaire
                            setSubActivities([]); // Vide les sous-activités
                            setShowToast(false);

                            // Actualise la page après 3 secondes
                            window.location.reload(); // Reloads the page
                        }, 3000); // 3 secondes
                    }
                } else {
                    setShowToast(true);
                    setToastType("error");
                    setToastMessage("Error de la creation de l activité")
                }




            } catch (error) {
                console.log("Erreur lors de la création :", error);
            }
        }
    };



    const submitter: SubmitHandler<ActivityData> = async (data) => {
        const completeData = {
            ...data,
            subactivities: subActivities,
            userId: 1,
            ...otherPayload,
        };

        try {
            console.log("Payload envoyé :", completeData);
            const response = await createActivity(completeData);

            if (response?.ok) {
                setShowToast(true);
                setToastType("success");
                setToastMessage("Activité créée avec succès")
                setTimeout(() => {
                    setShowSidebar(false);
                    setStep(1);
                    reset();
                    setSubActivities([]);
                    setShowToast(false);
                    window.location.reload();
                }, 3000);
            } else {
                setShowToast(true);
                setToastType("error");
                setToastMessage("Error de la creation de l activité")
            }
        } catch (error) {
            console.log("Erreur lors de la création :", error);
        }

    };

    // Function to handle closing the popup and triggering submission
    const handlePopupClose = () => {
        setShowPopup(false); // Close the popup
        handleSubmit(submitter)(); // Trigger form submission with the budget value
        console.log("Popup")
    };


    const addSubActivity = () => {
        // La sauvegarde se fait automatiquement via useEffect

        setSubActivities([
            ...subActivities,
            {
                titre: "",
                resultat: "",
                province: "",
                responsable: "",
                autreService: "",
                debut: "",
                fin: "",
                indicateur: "",
                budget: undefined,
                livrable: "",
                userId: 1,
                typelivrable: "",

            },
        ]);
        setSubStep(subActivities.length); // Go to the newly added sub-activity
    };

    const removeSubActivity = (index: number) => {
        setSubActivities(subActivities.filter((_, i) => i !== index));
        if (subStep === index) {
            // Adjust the current step if the deleted step was active
            setSubStep(Math.max(0, subStep - 1));
        }
        setIsModalOpen(false)
    };

    const handleNextStep = async () => {
        const valid = await trigger(); // Validate all fields
        if (valid) {
            setStep(2); // Move to the next step if validation passes
        }
    };

    const handleSelectChange = (e, subStep) => {
        const value = e.target.value;
        updateSubActivity(subStep, "typelivrable", value);

        // Set autreValue to true if "Autre" is selected, false otherwise
        if (value === "Autre") {
            setAutreValue(true);
        } else {
            setAutreValue(false);
        }
    };

    // Fonction pour gérer les données importées
    const handleDataImported = (data: Partial<ActivityData>) => {
        // Pré-remplir les champs de l'activité principale
        if (data.titre) setValue("titre", data.titre);
        if (data.description) setValue("description", data.description);
        if (data.direction) setValue("direction", data.direction);
        if (data.province) setValue("province", data.province);
        if (data.livrable) setValue("livrable", data.livrable);
        if (data.typelivrable) setValue("typelivrable", data.typelivrable);
        if (data.resultat) setValue("resultat", data.resultat);
        if (data.budget) setValue("budget", data.budget);

        // Pré-remplir les sous-activités
        if (data.subactivities && data.subactivities.length > 0) {
            setSubActivities(data.subactivities);
        }

        // Forcer le re-render des composants Select
        setRefreshKey(prev => prev + 1);
    };

    const renderStepContent = () => {
        if (step === 1) {
            return (
                <>
                    {/* Composant d'import de fichier */}
                    <FileImporter onDataImported={handleDataImported} />

                    <div className="space-y-5">
                        <div className="flex flex-col">
                            <label className="text-sm font-semibold text-gray-700 mb-2 flex items-center">
                                <span className="w-2 h-2 bg-primary rounded-full mr-2"></span>
                                Titre de l&#39;activité principale
                                <span className="text-red-500 ml-1">*</span>
                            </label>
                            <input
                                type="text"
                                placeholder="Entrer le titre de l'activité principale"
                                className={`border-2 ${errors.titre ? "border-red-400" : "border-gray-200"} focus:border-primary rounded-lg p-3 outline-none transition-all duration-200 hover:border-gray-300`}
                                {...register("titre", { required: "Le titre est requis" })}
                            />
                            {errors.titre && (
                                <small className="text-red-500 mt-1 flex items-center">
                                    <span className="mr-1">⚠️</span>{errors.titre.message}
                                </small>
                            )}
                        </div>

                        <div className="flex flex-col">
                            <label className="text-sm font-semibold text-gray-700 mb-2 flex items-center">
                                <span className="w-2 h-2 bg-primary rounded-full mr-2"></span>
                                Direction
                                <span className="text-red-500 ml-1">*</span>
                            </label>
                            <select
                                className={`border-2 ${errors.direction ? "border-red-400" : "border-gray-200"} focus:border-primary rounded-lg p-3 outline-none transition-all duration-200 hover:border-gray-300 bg-white`}
                                {...register("direction", { required: "La direction est requise" })}
                            >
                                <option value="">Sélectionner une direction</option>
                                {directions?.map(direction => (
                                    <option value={direction?.direction} key={direction.direction}>{direction.direction}</option>
                                ))}
                            </select>
                            {errors.direction && <span className="error text-red-500 mt-1 flex items-center"><span className="mr-1">⚠️</span>La direction est requise</span>}
                        </div>

                        <div className="flex flex-col">
                            <label className="text-sm font-semibold text-gray-700 mb-2 flex items-center">
                                <span className="w-2 h-2 bg-primary rounded-full mr-2"></span>
                                Provinces
                                <span className="text-red-500 ml-1">*</span>
                            </label>
                            <Select
                                key={`province-select-${refreshKey}`}
                                options={provincesOptions}
                                isMulti
                                placeholder="Choisissez une ou plusieurs provinces"
                                defaultValue={
                                    getValues("province")
                                        ?.split(";")
                                        .map(value => ({
                                            value, label: provincesOptions.find(option => option.value === value)?.label || value,
                                        })) || []
                                }
                                onChange={handleProvinceChange}
                                className="react-select-container"
                                classNamePrefix="react-select"
                                styles={selectControlStyles}
                            />
                            {errors.province && (
                                <span className="text-red-500 text-sm mt-1 flex items-center"><span className="mr-1">⚠️</span>Au moins une province est requise</span>
                            )}
                        </div>
                        <div className="flex flex-col">
                            <label className="text-sm font-semibold text-gray-700 mb-2 flex items-center">
                                <span className="w-2 h-2 bg-primary rounded-full mr-2"></span>
                                Livrable
                                <span className="text-red-500 ml-1">*</span>
                            </label>
                            <input
                                type="text"
                                placeholder="Entrer le livrable de l'activité principale"
                                className={`border-2 ${errors.livrable ? "border-red-400" : "border-gray-200"} focus:border-primary rounded-lg p-3 outline-none transition-all duration-200 hover:border-gray-300`}
                                {...register("livrable", { required: "Le livrable est requis" })}
                            />
                            {errors.livrable && <span className="error text-red-500 mt-1 flex items-center"><span className="mr-1">⚠️</span>Le livrable est requis</span>}
                        </div>

                        <div className="flex flex-col">
                            <label className="text-sm font-semibold text-gray-700 mb-2 flex items-center">
                                <span className="w-2 h-2 bg-primary rounded-full mr-2"></span>
                                Type de livrable
                                <span className="text-red-500 ml-1">*</span>
                            </label>
                            <select
                                {...register("typelivrable", { required: true })}
                                onChange={handleTypeChange}
                                className={`border-2 ${errors.typelivrable ? "border-red-400" : "border-gray-200"} focus:border-primary rounded-lg p-3 outline-none transition-all duration-200 hover:border-gray-300 bg-white`}
                            >
                                <option value="">Sélectionner le type de livrable</option>
                                <option value="Support décisionnel">Support décisionnel</option>
                                <option value="Rapport">Rapport</option>
                                <option value="Bilan">Bilan</option>
                                <option value="PV">PV</option>
                                <option value="Autre">Autre</option>
                            </select>
                            {errors.typelivrable && (
                                <span className="error text-red-500 mt-1 flex items-center">
                                    <span className="mr-1">⚠️</span>Type de livrable est requis
                                </span>
                            )}
                        </div>

                        {isOther && (
                            <div className="flex flex-col">
                                <label className="text-sm font-semibold text-gray-700 mb-2 flex items-center">
                                    <span className="w-2 h-2 bg-primary rounded-full mr-2"></span>
                                    Précisez le type de livrable
                                    <span className="text-red-500 ml-1">*</span>
                                </label>
                                <input
                                    type="text"
                                    placeholder="Entrer le type de livrable personnalisé"
                                    {...register("typelivrable", { required: "Ce champ est requis" })}
                                    className={`border-2 ${errors.typelivrable ? "border-red-400" : "border-gray-200"} focus:border-primary rounded-lg p-3 outline-none transition-all duration-200 hover:border-gray-300`}
                                />
                                {errors.typelivrable && (
                                    <small className="text-red-500 mt-1 flex items-center"><span className="mr-1">⚠️</span>{errors.typelivrable.message}</small>
                                )}
                            </div>
                        )}

                        <div className="flex flex-col">
                            <label className="text-sm font-semibold text-gray-700 mb-2 flex items-center">
                                <span className="w-2 h-2 bg-primary rounded-full mr-2"></span>
                                Résultat Attendu
                                <span className="text-red-500 ml-1">*</span>
                            </label>
                            <textarea
                                rows={4}
                                placeholder="Décrire le résultat attendu à l'issue de l'activité"
                                className={`border-2 ${errors.resultat ? "border-red-400" : "border-gray-200"} focus:border-primary rounded-lg p-3 outline-none transition-all duration-200 hover:border-gray-300 resize-none`}
                                {...register("resultat", { required: "Le résultat est requis" })}
                            />
                            {errors.resultat && (
                                <small className="text-red-500 mt-1 flex items-center"><span className="mr-1">⚠️</span>{errors.resultat.message}</small>
                            )}
                        </div>
                        <div className="flex flex-col">
                            <label className="text-sm font-semibold text-gray-700 mb-2 flex items-center">
                                <span className="w-2 h-2 bg-gray-400 rounded-full mr-2"></span>
                                Description
                            </label>
                            <textarea
                                rows={4}
                                placeholder="Entrer la description détaillée de l'activité"
                                className={`border-2 ${errors.description ? "border-red-400" : "border-gray-200"} focus:border-primary rounded-lg p-3 outline-none transition-all duration-200 hover:border-gray-300 resize-none`}
                                {...register("description", { required: "La description est requise" })}
                            />
                        </div>
                    </div>

                    <div className="flex justify-end mt-8 pt-6 border-t border-gray-200">
                        <button
                            type="button"
                            onClick={handleNextStep}
                            className="flex items-center bg-gradient-to-r from-primary to-blue-600 hover:from-blue-600 hover:to-primary py-3 px-8 text-white rounded-lg justify-center shadow-lg hover:shadow-xl transition-all duration-300 group"
                        >
                            <span className="font-semibold">Suivant</span>
                            <FaArrowRight className="ml-2 transform transition-transform duration-300 group-hover:translate-x-1" />
                        </button>
                    </div>
                </>
            );
        } else if (step === 2) {
            return (
                <>
                    <Modal show={isModalOpen} onClose={() => setIsModalOpen(false)}>
                        <Modal.Header>Confirmer la suppression</Modal.Header>
                        <Modal.Body>
                            <p className="dark:text-white">Êtes-vous sûr de vouloir supprimer ce formulaire ?</p>
                        </Modal.Body>
                        <Modal.Footer>
                            <button
                                className="bg-gray-500 text-white px-4 py-2 rounded-md"
                                onClick={() => setIsModalOpen(false)} // Close the modal on cancel
                            >
                                Annuler
                            </button>
                            <button
                                className={`bg-red-500 text-white px-4 py-2 rounded-md `}
                                onClick={() => removeSubActivity(subStep)}
                            // disabled={deleting} 
                            >
                                Supprimer la sous activité
                            </button>
                        </Modal.Footer>
                    </Modal>
                    <div className="flex justify-between mb-6 pb-4 border-b border-gray-200">
                        <button
                            type="button"
                            onClick={() => setStep(1)}
                            className="flex items-center bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 px-4 rounded-lg transition-all duration-200 group"
                        >
                            <FaArrowLeft className="mr-2 transform transition-transform duration-300 group-hover:-translate-x-1" />
                            <span className="font-medium">Retour à l&apos;activité</span>
                        </button>
                        {subActivities.length > 0 && (
                            <button
                                type="button"
                                onClick={() => setIsModalOpen(true)}
                                className="flex items-center bg-red-50 hover:bg-red-100 text-red-600 py-2 px-4 rounded-lg transition-all duration-200 border border-red-200 hover:border-red-300"
                            >
                                <MdDelete className="mr-2" />
                                <span className="font-medium">Supprimer</span>
                            </button>
                        )}
                    </div>
                    {subActivities.length > 0 && (
                        <div className="w-full">
                            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-4 mb-6">
                                <h3 className="font-bold text-lg text-gray-800 flex items-center">
                                    <span className="bg-primary text-white rounded-full w-8 h-8 flex items-center justify-center mr-3 text-sm">
                                        {subStep + 1}
                                    </span>
                                    Sous-activité {subStep + 1} sur {subActivities.length}
                                </h3>
                            </div>

                            <div className="space-y-5">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="flex flex-col">
                                        <label className="text-sm font-semibold text-gray-700 mb-2 flex items-center">
                                            <span className="w-2 h-2 bg-primary rounded-full mr-2"></span>
                                            Titre
                                            <span className="text-red-500 ml-1">*</span>
                                        </label>
                                        <input
                                            placeholder="Saisir le titre de la sous activité"
                                            type="text"
                                            className="border-2 border-gray-200 focus:border-primary rounded-lg p-3 outline-none transition-all duration-200 hover:border-gray-300"
                                            value={subActivities[subStep]?.titre || ""}
                                            onChange={(e) =>
                                                updateSubActivity(subStep, "titre", e.target.value)
                                            }
                                            required
                                        />
                                    </div>
                                    <div className="flex flex-col">
                                        <label className="text-sm font-semibold text-gray-700 mb-2 flex items-center">
                                            <span className="w-2 h-2 bg-primary rounded-full mr-2"></span>
                                            Résultat
                                            <span className="text-red-500 ml-1">*</span>
                                        </label>
                                        <input
                                            placeholder="Saisir le résultat attendu"
                                            type="text"
                                            className="border-2 border-gray-200 focus:border-primary rounded-lg p-3 outline-none transition-all duration-200 hover:border-gray-300"
                                            value={subActivities[subStep]?.resultat || ""}
                                            onChange={(e) =>
                                                updateSubActivity(subStep, "resultat", e.target.value)
                                            }
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="flex flex-col">
                                        <label className="text-sm font-semibold text-gray-700 mb-2 flex items-center">
                                            <span className="w-2 h-2 bg-primary rounded-full mr-2"></span>
                                            Province
                                            <span className="text-red-500 ml-1">*</span>
                                        </label>
                                        <Select
                                            options={provincesOptions}
                                            isMulti
                                            placeholder="Choisissez une ou plusieurs provinces"
                                            defaultValue={
                                                (subActivities[subStep]?.province || "")
                                                    .split(";")
                                                    .map(value => ({
                                                        value,
                                                        label: provincesOptions.find(option => option.value === value)?.label || value,
                                                    })) || []
                                            }
                                            onChange={handleSubActivityProvinceChange}
                                            className="react-select-container uniform-height flex w-full"
                                            classNamePrefix="react-select"
                                            styles={selectControlStyles}
                                        />
                                    </div>
                                    <div className="flex flex-col">
                                        <label className="text-sm font-semibold text-gray-700 mb-2 flex items-center">
                                            <span className="w-2 h-2 bg-primary rounded-full mr-2"></span>
                                            Division responsable
                                            <span className="text-red-500 ml-1">*</span>
                                        </label>
                                        <select
                                            className="border-2 border-gray-200 focus:border-primary rounded-lg p-3 outline-none transition-all duration-200 hover:border-gray-300 bg-white"
                                            value={subActivities[subStep]?.responsable || ""}
                                            onChange={(e) =>
                                                updateSubActivity(subStep, "responsable", e.target.value)
                                            }
                                            required
                                        >
                                            <option value="">Sélectionner une division</option>
                                            {divisions?.map(division => (
                                                <option value={division.division} key={division.division}>{division.division}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>


                                {/* <div className="flex flex-col w-full px-2 mb-4">
                                <label>Autres services à impliquer</label>
                                <select
                                    className="border border-[#515151] mt-1 p-2  px-3 rounded-md outline-none focus:outline-2 focus:outline-primary focus:border-none"
                                    value={subActivities[subStep]?.autreService || ""}
                                    onChange={(e) =>
                                        updateSubActivity(subStep, "autreService", e.target.value)
                                    }

                                >
                                    <option value="" > Choisir la division</option>
                                    {divisions.map(division => (
                                        <option value={division.division} key={division.division} > {division.division} </option>
                                    ))}
                                </select>
                            </div> */}
                                <div className="flex flex-col">
                                    <label className="text-sm font-semibold text-gray-700 mb-2 flex items-center">
                                        <span className="w-2 h-2 bg-gray-400 rounded-full mr-2"></span>
                                        Autres services à impliquer
                                    </label>
                                    <Select
                                        options={divisionOptions}
                                        isMulti
                                        placeholder="Choisissez une ou plusieurs divisions (optionnel)"
                                        defaultValue={
                                            (subActivities[subStep]?.autreService || "")
                                                ?.split(";")
                                                .map(value => ({
                                                    value,
                                                    label: divisionOptions.find(option => option.value === value)?.label || value,
                                                })) || []
                                        }
                                        onChange={handleDivisionChange}
                                        className="react-select-container"
                                        classNamePrefix="react-select"
                                        styles={selectControlStyles}
                                    />
                                </div>


                                <div className="grid grid-cols-2 gap-4">
                                    <div className="flex flex-col">
                                        <label className="text-sm font-semibold text-gray-700 mb-2 flex items-center">
                                            <span className="w-2 h-2 bg-primary rounded-full mr-2"></span>
                                            Date de début
                                            <span className="text-red-500 ml-1">*</span>
                                        </label>
                                        <input
                                            type="date"
                                            className="border-2 border-gray-200 focus:border-primary rounded-lg p-3 outline-none transition-all duration-200 hover:border-gray-300"
                                            value={subActivities[subStep]?.debut || ""}
                                            onChange={(e) =>
                                                updateSubActivity(subStep, "debut", e.target.value)
                                            }
                                            required
                                        />
                                    </div>
                                    <div className="flex flex-col">
                                        <label className="text-sm font-semibold text-gray-700 mb-2 flex items-center">
                                            <span className="w-2 h-2 bg-primary rounded-full mr-2"></span>
                                            Date de fin
                                            <span className="text-red-500 ml-1">*</span>
                                        </label>
                                        <input
                                            type="date"
                                            className="border-2 border-gray-200 focus:border-primary rounded-lg p-3 outline-none transition-all duration-200 hover:border-gray-300"
                                            value={subActivities[subStep]?.fin || ""}
                                            onChange={(e) =>
                                                updateSubActivity(subStep, "fin", e.target.value)
                                            }
                                            required
                                        />
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="flex flex-col">
                                        <label className="text-sm font-semibold text-gray-700 mb-2 flex items-center">
                                            <span className="w-2 h-2 bg-gray-400 rounded-full mr-2"></span>
                                            Budget (USD)
                                        </label>
                                        <input
                                            placeholder="Saisir le budget prévisionnel"
                                            type="number"
                                            className="border-2 border-gray-200 focus:border-primary rounded-lg p-3 outline-none transition-all duration-200 hover:border-gray-300"
                                            value={subActivities[subStep]?.budget || ""}
                                            onChange={(e) =>
                                                updateSubActivity(subStep, "budget", Number(e.target.value))
                                            }
                                        />
                                    </div>
                                    <div className="flex flex-col">
                                        <label className="text-sm font-semibold text-gray-700 mb-2 flex items-center">
                                            <span className="w-2 h-2 bg-gray-400 rounded-full mr-2"></span>
                                            Livrable
                                        </label>
                                        <input
                                            placeholder="Saisir le livrable à fournir"
                                            type="text"
                                            className="border-2 border-gray-200 focus:border-primary rounded-lg p-3 outline-none transition-all duration-200 hover:border-gray-300"
                                            value={subActivities[subStep]?.livrable || ""}
                                            onChange={(e) =>
                                                updateSubActivity(subStep, "livrable", e.target.value)
                                            }
                                        />
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="flex flex-col">
                                        <label className="text-sm font-semibold text-gray-700 mb-2 flex items-center">
                                            <span className="w-2 h-2 bg-gray-400 rounded-full mr-2"></span>
                                            Type de livrable
                                        </label>
                                        <select
                                            value={subActivities[subStep]?.typelivrable || ""}
                                            onChange={(e) => handleSelectChange(e, subStep)}
                                            className="border-2 border-gray-200 focus:border-primary rounded-lg p-3 outline-none transition-all duration-200 hover:border-gray-300 bg-white"
                                        >
                                            <option value="">Sélectionner le type de livrable</option>
                                            <option value="Support décisionnel">Support décisionnel</option>
                                            <option value="Rapport">Rapport</option>
                                            <option value="Bilan">Bilan</option>
                                            <option value="PV">PV</option>
                                            <option value="Autre">Autre</option>
                                        </select>
                                    </div>
                                    {autreValue && (
                                        <div className="flex flex-col">
                                            <label className="text-sm font-semibold text-gray-700 mb-2 flex items-center">
                                                <span className="w-2 h-2 bg-primary rounded-full mr-2"></span>
                                                Veuillez préciser
                                            </label>
                                            <input
                                                type="text"
                                                placeholder="Type de livrable personnalisé"
                                                value={subActivities[subStep]?.typelivrable || ""}
                                                onChange={(e) => updateSubActivity(subStep, "typelivrable", e.target.value)}
                                                className="border-2 border-gray-200 focus:border-primary rounded-lg p-3 outline-none transition-all duration-200 hover:border-gray-300"
                                            />
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="flex justify-between mt-6 pt-4 border-t border-gray-200">
                        {subStep > 0 && (
                            <button
                                type="button"
                                onClick={() => setSubStep((prev) => prev - 1)}
                                className="flex items-center bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 px-4 rounded-lg transition-all duration-200 group"
                            >
                                <FaArrowLeft className="mr-2 transform transition-transform duration-300 group-hover:-translate-x-1" />
                                <span className="font-medium">Précédente</span>
                            </button>
                        )}
                        {subStep < subActivities.length - 1 && (
                            <button
                                type="button"
                                onClick={() => {
                                    const current = subActivities[subStep];
                                    if (!current.titre || !current.resultat || !current.province || !current.responsable || !current.debut || !current.fin || !current.livrable || !current.typelivrable) {
                                        alert("Veuillez remplir tous les champs obligatoires de la sous-activité avant de continuer.");
                                        return;
                                    }
                                    setSubStep((prev) => prev + 1);
                                }}
                                className="flex items-center bg-gradient-to-r from-primary to-blue-600 hover:from-blue-600 hover:to-primary text-white py-2 px-4 rounded-lg transition-all duration-200 group"
                            >
                                <span className="font-medium">Suivante</span>
                                <FaArrowRight className="ml-2 transform transition-transform duration-300 group-hover:translate-x-1" />
                            </button>
                        )}
                    </div>

                    {showPopup && <ModalValidationActivity openModal={showPopup} setOpenModal={setShowPopup} setOtherPayload={setOtherPayload} otherPayload={otherPayload} submitter={handlePopupClose} />}


                    <div className="flex justify-between items-center mt-8 pt-6 border-t-2 border-gray-200">
                        <button
                            type="button"
                            onClick={() => {
                                if (isDirecteur) return;
                                if (subActivities.length > 0) {
                                    const current: any = subActivities[subStep];
                                    const missingFields: any = [];
                                    if (!current.titre) missingFields.push('Titre');
                                    if (!current.resultat) missingFields.push('Résultat');
                                    if (!current.province) missingFields.push('Province');
                                    if (!current.responsable) missingFields.push('Division responsable');
                                    if (!current.debut) missingFields.push('Date de début');
                                    if (!current.fin) missingFields.push('Date de fin');
                                    if (!current.livrable) missingFields.push('Livrable');
                                    if (!current.typelivrable) missingFields.push('Type de livrable');
                                    if (missingFields.length > 0) {
                                        alert(`Veuillez remplir les champs obligatoires suivants avant d'ajouter une nouvelle sous-activité :\n- ${missingFields.join("\n- ")}`);
                                        return;
                                    }
                                }
                                addSubActivity();
                            }}
                            disabled={isDirecteur}
                            className={`flex items-center text-white py-3 px-6 rounded-lg shadow-lg transition-all duration-300 ${isDirecteur ? 'bg-gray-300 cursor-not-allowed shadow-none' : 'bg-green-600 hover:bg-green-700 hover:shadow-xl'}`}
                        >
                            <FiPlus className="mr-2 text-lg" />
                            <span className="font-semibold">Ajouter une sous-activité</span>
                        </button>

                        {isDirecteur && (
                            <span className="ml-3 text-[11px] text-gray-500">
                                Création indisponible durant cette période
                            </span>
                        )}
                        <button
                            type="submit"
                            disabled={isDirecteur}
                            className={`flex items-center text-white py-3 px-8 rounded-lg shadow-lg transition-all duration-300 font-semibold ${isDirecteur ? 'bg-gray-300 cursor-not-allowed shadow-none' : 'bg-gradient-to-r from-primary to-blue-600 hover:from-blue-600 hover:to-primary hover:shadow-xl'}`}
                        >
                            ✓ Soumettre l&apos;activité
                        </button>
                    </div>
                    {showToast && (
                        <Toast
                            type={toastType}
                            message={toastMessage}
                            onClose={handleClose}
                        />
                    )}


                </>
            );
        }
    };

    return (
        <>
            <div className="flex items-center gap-2">
                <button
                    className={`flex items-center gap-1.5 text-white text-xs font-medium py-1.5 px-3 rounded-md transition-all duration-300 shadow-sm ${isDirecteur ? 'bg-gray-300 cursor-not-allowed shadow-none' : 'bg-gradient-to-r from-primary to-blue-600 hover:from-blue-600 hover:to-primary hover:shadow-md'}`}
                    onClick={isDirecteur ? undefined : () => setShowSidebar(true)}
                    disabled={isDirecteur}
                >
                    <FiPlus className="text-sm" />
                    <span>Nouvelle activité</span>
                </button>

                {isDirecteur && (
                    <span className="text-[10px] text-gray-500">
                        Création indisponible durant cette période
                    </span>
                )}
            </div>

            <Modal
                show={showSidebar}
                onClose={() => setShowSidebar(false)}
                size="5xl"
                dismissible
                className="backdrop-blur-sm"
                style={{ marginLeft: '120px' }}
            >
                <Modal.Header className="border-b-2 border-primary bg-gradient-to-r from-blue-50 to-indigo-50">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center">
                            <FiPlus className="text-white text-xl" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-gray-800">
                                {step === 1 ? "Nouvelle Activité" : `Sous-activités (${subActivities.length})`}
                            </h2>
                            <p className="text-sm text-gray-500">
                                {step === 1 ? "Étape 1/2 : Informations principales" : "Étape 2/2 : Détails des sous-activités"}
                            </p>
                        </div>
                    </div>
                </Modal.Header>

                <Modal.Body className="p-0">
                    <div className="max-h-[70vh] overflow-y-auto">
                        <div className="p-6 bg-white">
                            <form className="w-full" onSubmit={handleSubmit(onSubmit)}>
                                {renderStepContent()}
                            </form>
                        </div>
                    </div>
                </Modal.Body>
            </Modal>
        </>
    );
}
