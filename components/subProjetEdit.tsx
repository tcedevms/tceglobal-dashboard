"use client";

import ShowAlert from "./../components/swal";
import { getDivisions } from './../lib/request';
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Select from 'react-select';
import provincesData from './../data/provinces.json';
import { FiEdit3, FiX } from "react-icons/fi";

type OptionType = {
    value: string;
    label: string;
};

type EditSubTaskProps = {
    closeModal: () => void;
    handleChange: any;
    handleUpdate: () => Promise<void>;
    formData: {
        titre: string;
        responsable: string;
        status: string;
        debut: string;
        fin: string;
        budget: number;
        province: string;
        livrable: any
        typelivrable: string;
        autreService: string;
    };
};

const EditSubTask: React.FC<EditSubTaskProps> = ({ closeModal, handleChange, handleUpdate, formData }) => {
    const [divisions, setDivisions] = useState([]);
    const [showCustomTypeLivrable, setShowCustomTypeLivrable] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const provinces = provincesData;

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

    const typeLivrableOptions = [
        { value: "support décisionnel", label: "📊 Support décisionnel" },
        { value: "rapport", label: "📄 Rapport" },
        { value: "bilan", label: "📋 Bilan" },
        { value: "pv", label: "📝 PV" },
        { value: "autre", label: "📎 Autre" },
    ];

    const handleMultiSelectChange = (selectedOptions: any, fieldName: string) => {
        const values = selectedOptions.map((option: OptionType) => option.value).join(";");
        handleChange({ target: { name: fieldName, value: values } });
    };

    const handleTypeLivrableChange = (e: any) => {
        const value = e.target.value;
        handleChange({ target: { name: "typelivrable", value } });
        setShowCustomTypeLivrable(value === "autre");
    };

    const handleLivrableChange = (e: any) => {
        const { value } = e.target;
        handleChange({
            target: {
                name: "livrable",
                value: value
            }
        });
    };

    const handleSaveChanges = async () => {
        setIsSubmitting(true);
        try {
            await handleUpdate();
        } catch (error) {
            await ShowAlert(
                "Erreur",
                `Une erreur est survenue lors de la mise à jour. Veuillez réessayer. ${error}`,
                "error"
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    const provincesOptions: OptionType[] = Object.keys(provinces).map(province => ({
        value: province,
        label: province,
    }));

    const divisionOptions = divisions.map((item: any) => ({
        value: item.division,
        label: item.division,
    }));

    const selectStyles = {
        control: (base: any) => ({
            ...base,
            minHeight: '34px',
            fontSize: '12px',
            borderColor: '#e5e7eb',
            backgroundColor: '#f9fafb',
            borderRadius: '8px',
        }),
        valueContainer: (base: any) => ({
            ...base,
            padding: '0 8px',
        }),
        multiValue: (base: any) => ({
            ...base,
            backgroundColor: '#e0e7ff',
            borderRadius: '4px',
        }),
    };

    const modalContent = (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex justify-center items-center z-[9999]">
            <div className="bg-white rounded-xl w-[550px] max-h-[90vh] overflow-hidden shadow-2xl">
                {/* Header */}
                <div className="px-5 py-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-slate-50">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                                <FiEdit3 className="text-primary text-lg" />
                            </div>
                            <div>
                                <h3 className="text-sm font-bold text-gray-800">Modifier la sous-activité</h3>
                                <p className="text-[10px] text-gray-500">Mettez à jour les informations</p>
                            </div>
                        </div>
                        <button
                            onClick={closeModal}
                            className="p-1.5 text-gray-400 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                            <FiX className="text-lg" />
                        </button>
                    </div>
                </div>

                {/* Body */}
                <div className="px-5 py-4 max-h-[60vh] overflow-y-auto">
                    <form className="space-y-3">
                        {/* Titre */}
                        <div>
                            <label className="text-[11px] font-medium text-gray-600 mb-1 block">Titre *</label>
                            <input
                                name="titre"
                                value={formData.titre || ""}
                                onChange={handleChange}
                                className="w-full text-xs bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all"
                                placeholder="Titre de la sous-activité"
                            />
                        </div>

                        {/* Province */}
                        <div>
                            <label className="text-[11px] font-medium text-gray-600 mb-1 block">Province(s)</label>
                            <Select
                                isMulti
                                options={provincesOptions}
                                onChange={(selected) => handleMultiSelectChange(selected, "province")}
                                className="react-select-container text-xs"
                                classNamePrefix="react-select"
                                placeholder="Sélectionner..."
                                styles={selectStyles}
                            />
                        </div>

                        {/* Livrable & Type */}
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="text-[11px] font-medium text-gray-600 mb-1 block">Livrable</label>
                                <input
                                    name="livrable"
                                    value={formData.livrable || ""}
                                    onChange={handleLivrableChange}
                                    className="w-full text-xs bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all"
                                    placeholder="Description du livrable"
                                />
                            </div>
                            <div>
                                <label className="text-[11px] font-medium text-gray-600 mb-1 block">Type de livrable</label>
                                <select
                                    name="typelivrable"
                                    value={formData.typelivrable || ""}
                                    onChange={handleTypeLivrableChange}
                                    className="w-full text-xs bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all"
                                >
                                    <option value="" disabled>Sélectionner...</option>
                                    {typeLivrableOptions.map((option, index) => (
                                        <option key={index} value={option.value}>
                                            {option.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {showCustomTypeLivrable && (
                            <input
                                name="typelivrable"
                                value={formData.typelivrable || ""}
                                onChange={handleChange}
                                className="w-full text-xs bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all"
                                placeholder="Précisez le type de livrable"
                            />
                        )}

                        {/* Division responsable */}
                        <div>
                            <label className="text-[11px] font-medium text-gray-600 mb-1 block">Division responsable</label>
                            <select
                                name="responsable"
                                value={formData.responsable || ""}
                                onChange={handleChange}
                                className="w-full text-xs bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all"
                            >
                                <option value="" disabled>Sélectionner...</option>
                                {divisions.map((division: any, index) => (
                                    <option key={index} value={division?.division}>
                                        {division?.division}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Autres divisions */}
                        <div>
                            <label className="text-[11px] font-medium text-gray-600 mb-1 block">Autres divisions concernées</label>
                            <Select
                                isMulti
                                options={divisionOptions}
                                onChange={(selected) => handleMultiSelectChange(selected, "autreService")}
                                className="react-select-container text-xs"
                                classNamePrefix="react-select"
                                placeholder="Sélectionner..."
                                styles={selectStyles}
                            />
                        </div>

                        {/* Dates */}
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="text-[11px] font-medium text-gray-600 mb-1 block">Date de début</label>
                                <input
                                    name="debut"
                                    value={formData.debut || ""}
                                    onChange={handleChange}
                                    type="date"
                                    className="w-full text-xs bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all"
                                />
                            </div>
                            <div>
                                <label className="text-[11px] font-medium text-gray-600 mb-1 block">Date de fin</label>
                                <input
                                    name="fin"
                                    value={formData.fin || ""}
                                    onChange={handleChange}
                                    type="date"
                                    className="w-full text-xs bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all"
                                />
                            </div>
                        </div>

                        {/* Budget */}
                        <div>
                            <label className="text-[11px] font-medium text-gray-600 mb-1 block">Budget (USD)</label>
                            <input
                                name="budget"
                                type="number"
                                value={formData.budget ?? 0}
                                onChange={handleChange}
                                className="w-full text-xs bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all"
                                placeholder="0"
                            />
                        </div>
                    </form>
                </div>

                {/* Footer */}
                <div className="px-5 py-3 border-t border-gray-100 bg-gray-50/50 flex justify-end gap-2">
                    <button
                        type="button"
                        onClick={closeModal}
                        className="px-4 py-2 text-xs font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                        Annuler
                    </button>
                    <button
                        type="button"
                        onClick={handleSaveChanges}
                        disabled={isSubmitting}
                        className="px-4 py-2 text-xs font-medium text-white bg-primary rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 flex items-center gap-1.5"
                    >
                        {isSubmitting ? (
                            <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                            <FiEdit3 className="text-sm" />
                        )}
                        Sauvegarder
                    </button>
                </div>
            </div>
        </div>
    );

    // Utiliser createPortal pour rendre le modal directement dans le body
    if (typeof document !== 'undefined') {
        return createPortal(modalContent, document.body);
    }
    return modalContent;
};

export default EditSubTask;
