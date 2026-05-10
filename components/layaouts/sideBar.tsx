"use client";
import React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {  IoCalendarNumberSharp, IoChevronDown } from "react-icons/io5";

import { TbChartPie, TbMoneybag } from "react-icons/tb";


// Configuration des URLs via variables d'environnement
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || '';

import { useAutoLogout } from "../../lib/useAutoLogout";

const SideBar: React.FC = () => {
    const pathname = usePathname();

    const isBudgetSubActive = pathname.startsWith("/annual-budget") || pathname.startsWith("/departmetwise-budget") || pathname.startsWith("/categorywise-budget") || pathname.startsWith("/hr-budget");
    const [isBudgetMenuOpen, setIsBudgetMenuOpen] = React.useState<boolean>(true);

    React.useEffect(() => {
        if (isBudgetSubActive) setIsBudgetMenuOpen(true);
    }, [isBudgetSubActive]);

    // Fonction de déconnexion automatique
    const handleLogout = () => {
        if (typeof window !== "undefined") {
            localStorage.removeItem("tkn");
            localStorage.removeItem("usr");
            localStorage.removeItem("userGrantedData");
            window.location.href = `${APP_URL}/login`;
        }
    };

    // Hook d'inactivité
    useAutoLogout(handleLogout);

    // Fonction pour vérifier l'élément actif




    // Gestion des clics sur les applications
  


    return (
<div className="w-48 h-[100vh] left-0 pb-2 bg-white dark:bg-[#1f2937] z-10 border-r border-[#ebebeb] dark:border-gray-700 top-0 fixed text-[#2A2E34] dark:text-gray-100 custom-hauteur">

  {/* Logo */}
  <div className="h-16 flex justify-center items-center border-b border-[#ebebeb] dark:border-gray-700">
    {/* Logo */}
<div className="h-16 flex justify-center items-center border-b border-[#ebebeb] dark:border-gray-700">
  <Image
    src="/logo360.png"
    alt="TCE logo"
    width={120}
    height={48}
    priority
    className="object-contain"
  />
</div>
  </div>

  {/* Nav */}
  <div className="mt-6 px-3">
    <ul>

        <li className="text-sm my-2">

          {/* Parent button */}
          <button
            type="button"
            onClick={() => setIsBudgetMenuOpen((v) => !v)}
            className={`w-full px-2 rounded-md flex items-center justify-between py-1.5 transition-colors ${
              isBudgetSubActive
                ? "bg-secondary text-white"
                : "text-[#2A2E34] dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
            }`}
          >
            <span className="flex items-center">
              <TbMoneybag className="mr-2" />
              <span className="font-semibold text-xs">Suivi de budget</span>
            </span>
            <IoChevronDown
              className={`ml-2 transition-transform ${
                isBudgetMenuOpen ? "rotate-180" : "rotate-0"
              }`}
            />
          </button>

          {/* Sub-menu */}
          {isBudgetMenuOpen && (
            <div className="mt-1 ml-6 pl-2 border-l border-gray-200 dark:border-gray-600">

              <Link
                href="/annual-budget"
                className={`flex items-center gap-2 px-2 py-1 rounded-md text-xs font-semibold transition-colors ${
                  pathname.startsWith("/annual-budget") ||
                  pathname.startsWith("/departmetwise-budget")
                    ? "bg-secondary/10 text-secondary dark:bg-secondary/20 dark:text-white"
                    : "text-[#2A2E34] dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 dark:hover:text-white"
                }`}
              >
                <IoCalendarNumberSharp className="text-[14px]" />
                <span>Budget annuel</span>
              </Link>

              <Link
                href="/hr-budget"
                className={`flex items-center gap-2 px-2 py-1 rounded-md text-xs font-semibold transition-colors ${
                  pathname.startsWith("/hr-budget") ||
                  pathname.startsWith("/departmetwise-budget")
                    ? "bg-secondary/10 text-secondary dark:bg-secondary/20 dark:text-white"
                    : "text-[#2A2E34] dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 dark:hover:text-white"
                }`}
              >
                <IoCalendarNumberSharp className="text-[14px]" />
                <span>Budget Salariale</span>
              </Link>

              <Link
                href="/categorywise-budget"
                className={`mt-1 flex items-center gap-2 px-2 py-1 rounded-md text-xs font-semibold transition-colors ${
                  pathname.startsWith("/categorywise-budget")
                    ? "bg-secondary/10 text-secondary dark:bg-secondary/20 dark:text-white"
                    : "text-[#2A2E34] dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 dark:hover:text-white"
                }`}
              >
                <TbChartPie className="text-[14px]" />
                <span>Budget par catégories</span>
              </Link>

            </div>
          )}
        </li>

    </ul>
  </div>

</div>
    );
};

export default SideBar;

