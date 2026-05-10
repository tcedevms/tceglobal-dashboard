"use client"
import React, { useState } from 'react';
import { handleRefreshBudget } from './../../lib/request';
import { TbRefresh } from "react-icons/tb";
import { ImSpinner2 } from "react-icons/im"; // Import de l'icône de chargement

// Définition du type pour les props
type HeadingProps = {
    title: string; // 'title' est de type string
};

const Heading: React.FC<HeadingProps> = ({ title }) => {
    const [loading, setLoading] = useState(false);

    // Fonction pour gérer le rafraîchissement
    const handleRefresh = async () => {
        setLoading(true); // Active le loader
        try {
            await handleRefreshBudget(); // Appelle la fonction importée
            // window.location.reload(); // Recharge la page après succès
        } catch (error) {
            console.log("Erreur lors du rafraîchissement :", error);
        } finally {
            setLoading(false); // Désactive le loader
        }
    };

    return (
        <div className='border-b border-b-[#7d7da8] pb-5 mb-10 flex items-center w-full'>
            <div className="w-3/4">
                <h2 className="font-semibold text-[20px] dark:text-dark">{title}</h2>
            </div>
            <div className='w-1/4 flex flex-row-reverse'>
                <div
                    className={`bg-primary p-2 rounded-full text-white cursor-pointer transition-all duration-300 ${loading ? "opacity-70 cursor-not-allowed" : ""
                        }`}
                    onClick={loading ? undefined : handleRefresh} // Désactive le clic si en chargement
                >
                    {loading ? (
                        <ImSpinner2 className='text-[20px] animate-spin' /> // Icône de chargement qui tourne
                    ) : (
                        <TbRefresh className='text-[20px]' /> // Icône normale
                    )}
                </div>
            </div>
        </div>
    );
};

export default Heading;
