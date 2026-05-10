"use client";

import { Pagination } from "flowbite-react";
import { useRouter, useSearchParams } from "next/navigation";

const PaginationComponent = ({ currentPage, totalPages }: any) => {
    const router = useRouter();
    const searchParams = useSearchParams();

    const onPageChange = (page: number) => {
        // Crée un nouvel objet URLSearchParams avec les paramètres existants
        const query = new URLSearchParams(searchParams.toString());
        // Met à jour la page dans l'URL
        query.set('page', page.toString());
        // Modifie l'URL sans recharger la page
        router.push(`?${query.toString()}`);
    };

    return (
        <div className="flex overflow-x-auto sm:justify-center">
            <Pagination
                currentPage={currentPage}
                previousLabel="Précedent"
                nextLabel="Suivant"
                totalPages={totalPages}
                onPageChange={onPageChange}
            />
        </div>
    );
};

export default PaginationComponent;