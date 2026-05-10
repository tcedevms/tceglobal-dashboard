"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { FiFilter, FiCalendar, FiX } from "react-icons/fi";

const FilterForm = () => {
    const router = useRouter();
    const searchParams = useSearchParams();

    const [filters, setFilters] = useState({
        status: searchParams.get("status") || "",
        dateDebut: searchParams.get("dateDebut") || "",
        dateFin: searchParams.get("dateFin") || "",
    });

    const handleFilterChange = (key: string, value: string) => {
        const updatedFilters = { ...filters, [key]: value };
        setFilters(updatedFilters);

        const query = new URLSearchParams(searchParams.toString());
        Object.entries(updatedFilters).forEach(([filterKey, filterValue]) => {
            if (filterValue) {
                query.set(filterKey, filterValue);
            } else {
                query.delete(filterKey);
            }
        });

        router.push(`?${query.toString()}`);
    };

    const clearFilters = () => {
        setFilters({ status: "", dateDebut: "", dateFin: "" });
        const query = new URLSearchParams(searchParams.toString());
        query.delete("status");
        query.delete("dateDebut");
        query.delete("dateFin");
        router.push(`?${query.toString()}`);
    };

    const hasActiveFilters = filters.status || filters.dateDebut || filters.dateFin;

    return (
        <div className="flex items-center gap-2 flex-wrap">
            {/* Statut */}
            <div className="flex items-center gap-1.5 bg-white/70 backdrop-blur-sm rounded-md px-2 py-1.5 border border-gray-200/50 shadow-sm">
                <FiFilter className="w-3 h-3 text-gray-500" />
                <select
                    id="status"
                    value={filters.status}
                    onChange={(e) => handleFilterChange("status", e.target.value)}
                    className="bg-transparent text-[11px] text-gray-700 outline-none cursor-pointer pr-1 border-none focus:ring-0"
                >
                    <option value="">Tous les statuts</option>
                    <option value="en-cours">En cours</option>
                    <option value="termine">Terminé</option>
                    <option value="depasse">Dépassé</option>
                    <option value="a-faire">À faire</option>
                </select>
            </div>

            {/* Date début */}
            <div className="flex items-center gap-1.5 bg-white/70 backdrop-blur-sm rounded-md px-2 py-1.5 border border-gray-200/50 shadow-sm">
                <FiCalendar className="w-3 h-3 text-gray-500" />
                <input
                    type="date"
                    id="dateDebut"
                    value={filters.dateDebut}
                    onChange={(e) => handleFilterChange("dateDebut", e.target.value)}
                    className="bg-transparent text-[11px] text-gray-700 outline-none cursor-pointer border-none focus:ring-0"
                    placeholder="Date début"
                />
            </div>

            {/* Date fin */}
            <div className="flex items-center gap-1.5 bg-white/70 backdrop-blur-sm rounded-md px-2 py-1.5 border border-gray-200/50 shadow-sm">
                <FiCalendar className="w-3 h-3 text-gray-500" />
                <input
                    type="date"
                    id="dateFin"
                    value={filters.dateFin}
                    onChange={(e) => handleFilterChange("dateFin", e.target.value)}
                    className="bg-transparent text-[11px] text-gray-700 outline-none cursor-pointer border-none focus:ring-0"
                    placeholder="Date fin"
                />
            </div>

            {/* Bouton clear */}
            {hasActiveFilters && (
                <button
                    type="button"
                    onClick={clearFilters}
                    className="flex items-center gap-1 text-[10px] text-red-500 hover:text-red-600 transition-colors px-1.5 py-1 rounded hover:bg-red-50"
                >
                    <FiX className="w-3 h-3" />
                    Effacer
                </button>
            )}
        </div>
    );
};

export default FilterForm;
