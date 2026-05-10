"use client";
import { Button, Modal, Spinner } from "flowbite-react";
import { useState, useEffect } from "react";
import { FiEdit3 } from "react-icons/fi";
import { useForm, Controller } from "react-hook-form";
import Select from "react-select";
import { updateActivity, getDirections } from "@/lib/request";
import provincesData from './../../data/provinces.json'

type DraftDetails = {
    draftDetails: {
        id: number;
        titre: string;
        description: string;
        dateFin: string;
        // typelivrable?: string;
        livrable?: any;
        resultat?: string;
        direction?: string;
        province?: any;
    };
};
type OptionType = {
    value: string;
    label: string;
};

const ModalProject: React.FC<DraftDetails> = ({ draftDetails }) => {
    const [openModal, setOpenModal] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [directions, setDirections] = useState<{ direction: string }[]>([]);
    const provinces = provincesData;

    const provincesOptions: OptionType[] = Object.keys(provinces).map(province => ({
        value: province,
        label: province,
    }));
    // Initialisation de react-hook-form
    const { control, handleSubmit, setValue, getValues } = useForm({
        defaultValues: {
            titre: draftDetails?.titre || "",
            description: draftDetails?.description || "",
            dateFin: draftDetails?.dateFin || "",
            // typelivrable: draftDetails?.typelivrable || "",
            livrable: draftDetails?.livrable?.livrable || "",
            resultat: draftDetails?.resultat || "",
            direction: draftDetails?.direction || "",
            province: draftDetails?.province || "",
        }
    });

    // Charger les directions depuis l'API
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

    const onSubmit = async (data: any) => {
        console.log("data", data);
        setIsLoading(true);

        // Fonction pour obtenir uniquement les champs modifiés
        const getModifiedFields = (original: any, updated: any) => {
            const modifiedFields: any = {};
            for (const key in updated) {
                if (updated[key] !== original[key]) {
                    modifiedFields[key] = updated[key];
                }
            }
            return modifiedFields;
        };

        // Récupérer les champs modifiés
        const modifiedData = getModifiedFields(draftDetails, data);

        if (Object.keys(modifiedData).length === 0) {
            console.log("No changes detected.");
            setIsLoading(false);
            return;
        }

        try {
            const response = await updateActivity(draftDetails.id, modifiedData);
            console.log("Update successful:", response);

            // Actualisation de la page après la mise à jour
            window.location.reload();
        } catch (error) {
            console.log("Failed to update activity:", error);
        } finally {
            setIsLoading(false);
        }
    };


    return (
        <>
            <Button
                className="bg-black flex items-center outline-primary"
                onClick={() => setOpenModal(true)}
            >
                Modifier <FiEdit3 className="ml-3" />
            </Button>
            <Modal
                show={openModal}
                onClose={() => setOpenModal(false)}
                size="2xl"
            >
                <div className="w-full mx-auto">
                    <Modal.Header>Modifier l&apos;activité</Modal.Header>
                    <Modal.Body>
                        <form onSubmit={handleSubmit(onSubmit)} className="w-full flex flex-col">
                            <label className="dark:text-white">Titre de l&apos;activité</label>
                            <Controller
                                name="titre"
                                control={control}
                                render={({ field }) => (
                                    <input
                                        {...field}
                                        className="border border-[#131313] w-full outline-primary mb-2 p-2 rounded-sm dark:bg-white"
                                        placeholder="Titre"
                                    />
                                )}
                            />
                            <label className="dark:text-white">Description</label>
                            <Controller
                                name="description"
                                control={control}
                                render={({ field }) => (
                                    <textarea
                                        {...field}
                                        className="border-[#232323] w-full outline-primary p-2 rounded-sm dark:bg-white"
                                        placeholder="Description"
                                    />
                                )}
                            />
                            <label className="mt-2 dark:text-white">Deadline</label>
                            <Controller
                                name="dateFin"
                                control={control}
                                render={({ field }) => (
                                    <input
                                        type="date"
                                        {...field}
                                        className="border-[#232323] w-full outline-primary p-2 rounded-sm dark:bg-white"
                                    />
                                )}
                            />
                            {/* <label className="mt-2">Type livrable</label>
                            <Controller
                                name="typelivrable"
                                control={control}
                                render={({ field }) => (
                                    <select
                                        {...field}
                                        className="border border-[#232323] w-full outline-primary p-2 rounded-sm"
                                    >
                                        <option value="">Sélectionnez</option>
                                        <option value="Rapport">Rapport</option>
                                        <option value="Prestation">Prestation</option>
                                        <option value="Produit">Produit</option>
                                    </select>
                                )}
                            /> */}
                            <label className="mt-2 dark:text-white">Province</label>
                            <Controller
                                name="province"
                                control={control}
                                render={({ field }) => (
                                    <Select
                                        {...field}
                                        options={provincesOptions}
                                        isMulti
                                        placeholder="Choisissez une ou plusieurs provinces"
                                        defaultValue={
                                            getValues("province") // Récupère la valeur actuelle de `react-hook-form`
                                                ?.split(";") // Transforme la chaîne en tableau
                                                .map(value => ({
                                                    value, label: provincesOptions.find(option => option.value === value)?.label || value,
                                                })) || [] // Génère les options sélectionnées ou un tableau vide si aucune
                                        }
                                        onChange={(selected) => {
                                            const values = (selected as OptionType[]).map(item => item.value).join(';');
                                            console.log("Selected provinces (as string):", values);
                                            setValue("province", values); // Mise à jour dans `react-hook-form`
                                        }}
                                        className="react-select-container"
                                        classNamePrefix="react-select"
                                    />
                                )}
                            />

                            <label className="mt-2 dark:text-white">Résultat</label>
                            <Controller
                                name="resultat"
                                control={control}
                                render={({ field }) => (
                                    <input
                                        {...field}
                                        className="border border-[#232323] w-full outline-primary p-2 rounded-sm dark:bg-white"
                                        placeholder="Résultat"
                                    />
                                )}
                            />
                            <label className="mt-2 dark:text-white">Direction</label>
                            <Controller
                                name="direction"
                                control={control}
                                render={({ field }) => (
                                    <select
                                        {...field}
                                        className="border-[#232323] w-full outline-primary p-2 rounded-sm"
                                    >
                                        <option value="">Sélectionnez</option>
                                        {directions.map((dir) => (
                                            <option key={dir.direction} value={dir.direction}>
                                                {dir.direction}
                                            </option>
                                        ))}
                                    </select>
                                )}
                            />
                            <label className="mt-2 dark:text-white">Livrable</label>
                            <Controller
                                name="livrable"
                                control={control}
                                render={({ field }) => (
                                    <input
                                        {...field}
                                        className="border border-[#232323] w-full outline-primary p-2 rounded-sm dark:bg-white"
                                        placeholder="Livrable"
                                    />
                                )}
                            />
                        </form>
                    </Modal.Body>
                    <Modal.Footer>
                        <Button type="submit" onClick={handleSubmit(onSubmit)} disabled={isLoading}>
                            {isLoading ? (
                                <div className="flex items-center">
                                    <Spinner size="sm" className="mr-2" />
                                    Mise à jour...
                                </div>
                            ) : (
                                "Modifier"
                            )}
                        </Button>
                        <Button color="gray" onClick={() => setOpenModal(false)} disabled={isLoading}>
                            Annuler
                        </Button>
                    </Modal.Footer>
                </div>
            </Modal>
        </>
    );
};

export default ModalProject;
