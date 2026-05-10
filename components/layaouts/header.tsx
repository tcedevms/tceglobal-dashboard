"use client";
import React, { useState, useEffect, useCallback } from "react";
import { CiSearch } from "react-icons/ci";
import { CiSettings } from "react-icons/ci";

import { IoNotificationsOutline } from "react-icons/io5";
import { FiChevronDown } from "react-icons/fi";
import Image from "next/image";
import DropdownComponent from "./../../components/dropDwon";
import Link from "next/link";
import ThemeToggler from "./ThemeToggler";
import { getDrafts } from "./../../lib/request";
import { getCookie, setCookie } from 'cookies-next';
import LoadingSpinner from './../../components/LoadingSpinner';
import { useControlAccessModuleAndPrivilege } from './../../lib/moduleVerifier';
import { getUserInfos } from './../../lib/request';

// Configuration des URLs via variables d'environnement


interface User {
  nom: string;
  prenom: string;
  email: string;
  direction: string;
}

const deepSeek = (data: any, direction: string): number => {
  let count = 0;
  const traverse = (obj: any) => {
    if (Array.isArray(obj)) {
      obj.forEach(traverse);
    } else if (typeof obj === 'object' && obj !== null) {
      console.log("obj", obj)
      if (obj.direction === direction) count++;
      Object.values(obj).forEach(traverse);
    }
  };
  traverse(data);
  return count;
};

const Header = () => {
  const [showDropdown, setShowDropdown] = useState(false);
  const [draftData, setDraftData] = useState<number | null>(null);
  const [user, setUser] = useState<User | null>({
  nom: "Dupont",
  prenom: "Jean",
  email: "jean.dupont@yopmail.com",
  direction: "Finance",
});
  const [isLoading, setIsLoading] = useState(false);
  const [selectedYear, setSelectedYear] = useState<string>(() => {
    return getCookie('selectedYear')?.toString() || '2026';
  });

  const hasAccess = useControlAccessModuleAndPrivilege();
  const hasSettingsAccess = useControlAccessModuleAndPrivilege();



  const handleGetDrafts = useCallback(async () => {
    try {
      const drafts = await getDrafts("En attente");

      if (hasAccess) {
        setDraftData(drafts.length); // Show total count if hasAccess is true
      } else if (user?.direction) {
        const filteredCount = deepSeek(drafts, user.direction);

        setDraftData(filteredCount);
      }
    } catch (error) {
      console.log("Erreur lors de la récupération des drafts :", error);
    }
  }, [hasAccess, user?.direction]);

  useEffect(() => {
    const tkn = localStorage.getItem("tkn");
    if (tkn) {
      handleGetDrafts();
    }
  }, [handleGetDrafts, user]);

  const toggleDropdown = () => {
    setShowDropdown(!showDropdown);
  };

  const handleYearChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const year = e.target.value;
    setSelectedYear(year);
    setIsLoading(true);

    // Sauvegarder dans un cookie avec une expiration d'un an
    setCookie('selectedYear', year, { maxAge: 31536000 });

    try {
      // Récupérer le nom d'utilisateur depuis localStorage
      const storedUser = localStorage.getItem("usrI");
      if (storedUser) {
        const parsedUser = JSON.parse(storedUser);
        const username = parsedUser.username; // Assurez-vous que `username` est la clé correcte
        if (username) {
          // Appeler getUserInfos pour mettre à jour les données utilisateur
          const data = await getUserInfos(username);
          localStorage.setItem("user", data.id); // Store user id with label 'user'
          localStorage.setItem("usrI", JSON.stringify(data)); // Store the entire user object as a JSON string

          // Mettre à jour l'état `user` avec les nouvelles données
          setUser({
            nom: data.nom,
            prenom: data.prenom,
            email: data.email,
            direction: data.direction.direction,
          });
        }
      }
    } catch (error) {
      console.log("Failed to fetch user data:", error);
    }

    // Ajouter un petit délai pour l'animation
    setTimeout(() => {
      window.location.reload();
    }, 1000);
  };

  console.log("has Acess", hasAccess);



  const getInitials = (nom?: string, prenom?: string) => {
    const n = nom?.charAt(0)?.toUpperCase() || '';
    const p = prenom?.charAt(0)?.toUpperCase() || '';
    return `${p}${n}`;
  };

  return (
   <>
      {isLoading && <LoadingSpinner />}
      <div className="w-full bg-[#0a1f1a] h-12 flex justify-between pr-6 pl-52 top-0 fixed items-center box-border z-20 shadow-lg border-b border-emerald-500/30">

   

        {/* Center section - Search */}
        <div className="flex-1 max-w-md mx-8">
          <form className="w-full relative">
            <CiSearch
              className="absolute top-1/2 left-3 transform -translate-y-1/2 text-gray-400"
              size={16}
            />
            <input
              className="w-full bg-white/5 border border-white/10 rounded-xl py-2 pl-9 pr-4 text-sm text-white placeholder-gray-500 outline-none focus:border-indigo-500/50 focus:bg-white/10 transition-all duration-200"
              placeholder="Rechercher..."
            />
          </form>
        </div>

        {/* Right section - Actions & Profile */}
        <div className="flex items-center gap-3">
          {/* Year selector */}
          <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/5 border border-white/10 hover:border-white/20 transition-all duration-200">
            <span className="text-[10px] text-gray-500 uppercase tracking-wide">Année</span>
            <select
              className="bg-transparent text-xs text-white border-none focus:ring-0 p-0 cursor-pointer outline-none"
              value={selectedYear}
              onChange={handleYearChange}
            >
              <option value="2025" className="bg-[#1e1e2f]">2025</option>
              <option value="2026" className="bg-[#1e1e2f]">2026</option>
            </select>
          </div>

          {/* Notifications */}
          <Link href="/validation-des-activites" className="relative">
            <button className="p-2 rounded-xl bg-white/5 border border-white/10 text-gray-400 hover:text-white hover:bg-white/10 hover:border-white/20 transition-all duration-200">
              <IoNotificationsOutline size={18} />
            </button>
            {draftData !== null && draftData > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] flex items-center justify-center px-1 text-[10px] font-bold bg-gradient-to-r from-red-500 to-pink-500 text-white rounded-full shadow-lg">
                {draftData}
              </span>
            )}
          </Link>

          {/* Theme toggler */}
          <div className="p-1">
            <ThemeToggler />
          </div>

          {hasSettingsAccess && (
            <Link href="/reglages" className="relative">
              <button className="p-2 rounded-xl bg-white/5 border border-white/10 text-gray-400 hover:text-white hover:bg-white/10 hover:border-white/20 transition-all duration-200">
                <CiSettings size={20} />
              </button>
            </Link>
          )}

          <div className="h-6 w-px bg-white/10"></div>

          {/* Profile section */}
          <div
            className="relative flex items-center gap-2 cursor-pointer group"
            onClick={toggleDropdown}
          >
            <div className="relative">
              {user ? (
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold shadow-lg ring-2 ring-white/10 group-hover:ring-indigo-500/50 transition-all duration-200">
                  {getInitials(user.nom, user.prenom)}
                </div>
              ) : (
                <Image
                  src="/Avatar-PNG-Image.png"
                  alt="avatar"
                  width={32}
                  height={32}
                  className="rounded-xl ring-2 ring-white/10 group-hover:ring-indigo-500/50 transition-all duration-200"
                />
              )}
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-[#1e1e2f]"></span>
            </div>

            <div className="hidden sm:flex flex-col">
              <span className="text-xs font-medium text-white leading-tight">
                {user ? `${user.prenom || ''} ${user.nom || ''}`.trim() || 'Utilisateur' : 'Chargement...'}
              </span>
              <span className="text-[10px] text-gray-500 leading-tight">
                {user?.direction || 'Direction'}
              </span>
            </div>

            <FiChevronDown size={14} className="text-gray-500 group-hover:text-white transition-colors" />

            {showDropdown && user && (
              <div className="absolute top-full right-0 mt-3 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                <DropdownComponent
                  nom={user?.nom}
                  prenom={user?.prenom}
                  email={user?.email}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Header;