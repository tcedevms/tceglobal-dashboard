"use client"
import { useEffect, useState } from "react";
import { HiLogout } from "react-icons/hi";

// Configuration des URLs via variables d'environnement
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || '';

interface DropdownProps {
  nom: any;
  prenom: any;
  email: any;
}
const handleLogout = () => {
  window.location.href = `${APP_URL}/`
}


const DropdownComponent = ({ nom, prenom, email }: DropdownProps) => {
  const [mounted, setMounted] = useState(false);

useEffect(() => {
  setMounted(true);
}, []);

if (!mounted) return null;
  return (
    <div className="w-48 bg-white shadow-lg rounded-lg p-3">
      <div className="border-b pb-2 mb-2">
        <span className="block text-sm font-bold">{`${prenom} ${nom}`}</span>
        <span className="block text-sm text-gray-500 truncate">{email}</span>
      </div>
    
      <div className="border-t pt-2 mt-2">
        <li onClick={handleLogout} className="flex items-center cursor-pointer p-1 hover:bg-gray-100 rounded text-red-500">
          <HiLogout className="mr-2 text-lg" />
          Déconnexion
        </li>
      </div>
    </div>
  );
};

export default DropdownComponent;
