"use client";

import { Button, Modal } from "flowbite-react";

const ModalValidationActivity = ({ openModal, setOpenModal, setOtherPayload, otherPayload, submitter }) => {
    // Fonction utilitaire pour formater les dates en YYYY-MM-DD
    const formatDate = (date) => {
        const d = new Date(date);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, "0");
        const day = String(d.getDate()).padStart(2, "0");
        return `${year}-${month}-${day}`;
    };

    // Mise à jour dynamique du payload en fonction des champs
    const handleChange = (e) => {
        const { name, value, type } = e.target;

        let formattedValue = value;

        // Formater les dates si le champ est de type date
        if (type === "date") {
            formattedValue = formatDate(value);
        }

        // Convertir le budget en number
        if (name === "budget") {
            formattedValue = parseFloat(value); // Convertit la valeur en nombre
        }

        // Met à jour `otherPayload` avec la nouvelle valeur
        setOtherPayload((prev) => ({
            ...prev,
            [name]: formattedValue, // Met à jour la clé correspondante dans l'objet
        }));
    };

    const handleSubmit = () => {
        console.log("Payload envoyé :", otherPayload); // Vérifie les données avant l'envoi
        submitter(); // Appelle la fonction de soumission
        setOpenModal(false); // Ferme le modal
    };

    return (
        <>
            <Modal show={openModal} onClose={() => setOpenModal(false)}>
                <Modal.Header>Compléments d&apos;informations</Modal.Header>
                <Modal.Body>
                    <div className="w-full">
                        <label className="dark:text-white">Budget</label>
                        <input
                            type="number"
                            name="budget" // Utilise le nom "budget" pour identifier ce champ
                            className="w-full p-2 border border-[#242424] rounded-md"
                            onChange={handleChange} // Appelle handleChange à chaque modification
                        />
                    </div>
                    <div className="flex justify-between space-x-2">
                        <div className="flex flex-col w-1/2">
                            <label className="mt-2 dark:text-white">Date de début</label>
                            <input
                                type="date"
                                name="dateDebut" // Utilise le nom "dateDebut" pour identifier ce champ
                                className="w-full p-2 border border-[#242424] rounded-md"
                                onChange={handleChange} // Appelle handleChange à chaque modification
                            />
                        </div>
                        <div className="flex flex-col w-1/2">
                            <label className="mt-2 dark:text-white">Date de fin</label>
                            <input
                                type="date"
                                name="dateFin" // Utilise le nom "dateFin" pour identifier ce champ
                                className="w-full p-2 border border-[#242424] rounded-md"
                                onChange={handleChange} // Appelle handleChange à chaque modification
                            />
                        </div>
                    </div>
                </Modal.Body>
                <Modal.Footer>
                    <Button onClick={handleSubmit}>Soumettre</Button>
                    <Button color="gray" onClick={() => setOpenModal(false)}>
                        Annuler
                    </Button>
                </Modal.Footer>
            </Modal>
        </>
    );
};

export default ModalValidationActivity;
