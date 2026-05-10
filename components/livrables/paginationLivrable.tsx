
"use client";

import { Pagination } from "flowbite-react";

const PaginationLivrable = ({ totalPages, currentPage, onPageChange }: any) => {



    return (
        <div className="flex overflow-x-auto sm:justify-center">
            <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={onPageChange} showIcons previousLabel="Précedent"
                nextLabel="Suivant" />
        </div>
    );
}
export default PaginationLivrable
