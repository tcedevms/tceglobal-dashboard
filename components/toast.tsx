"use client";

import { Toast } from "flowbite-react";
import { HiCheck, HiExclamation, HiX } from "react-icons/hi";

// Typage des props
// type ToastType = "success" | "error" | "warning" | "info";

interface DynamicToastProps {
    type: any; // Type de la notification
    message: string; // Message affiché dans le toast
    onClose: () => void; // Fonction appelée à la fermeture du toast
}

const DynamicToast: React.FC<DynamicToastProps> = ({ type, message, onClose }) => {
    // Définir les styles et icônes dynamiques en fonction du type
    const typeStyles = {
        success: {
            icon: <HiCheck className="h-5 w-5" />,
            bgColor: "bg-green-100 text-green-500 dark:bg-green-800 dark:text-green-200",
        },
        error: {
            icon: <HiX className="h-5 w-5" />,
            bgColor: "bg-red-100 text-red-500 dark:bg-red-800 dark:text-red-200",
        },
        warning: {
            icon: <HiExclamation className="h-5 w-5" />,
            bgColor: "bg-orange-100 text-orange-500 dark:bg-orange-700 dark:text-orange-200",
        },
        info: {
            icon: <HiExclamation className="h-5 w-5" />,
            bgColor: "bg-blue-100 text-blue-500 dark:bg-blue-800 dark:text-blue-200",
        },
    };

    const { icon, bgColor } = typeStyles[type] || typeStyles.info; // Par défaut, type "info"

    return (
        <Toast className="">
            <div className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${bgColor}`}>
                {icon}
            </div>
            <div className="ml-3 text-sm font-normal">{message}</div>
            <Toast.Toggle onClick={onClose} />
        </Toast>
    );
};

export default DynamicToast;
