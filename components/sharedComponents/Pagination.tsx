"use client";

import React from "react";

type TablePaginationCustomProps = {
  count: number;
  page: number;
  rowsPerPage: number;
  onPageChange: (page: number) => void;
  onRowsPerPageChange: (rows: number) => void;
  rowsPerPageOptions?: number[];

  className?: string;
};

const TablePaginationCustom: React.FC<TablePaginationCustomProps> = ({
  count,
  page,
  rowsPerPage,
  onPageChange,
  onRowsPerPageChange,
  rowsPerPageOptions = [10, 20, 30, 40, 50, 100],

  className = "",
}) => {
  if (count === 0) return null;

  const totalPages = Math.max(1, Math.ceil(count / rowsPerPage));
  const canPrev = page > 0;
  const canNext = page < totalPages - 1;

  return (
    <div
      className={`mt-4 pt-4 border-t border-gray-100/60 ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white/60 backdrop-blur-sm rounded-xl border border-gray-100/60 px-3 py-2 shadow-sm">
        {/* Rows per page */}
        <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
          <span>Lignes par page</span>
          <select
            value={rowsPerPage}
            onChange={(e) => onRowsPerPageChange(Number(e.target.value))}
            className="border border-gray-200 rounded-lg px-2.5 py-1.5 bg-white text-gray-900 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/40"
          >
            {rowsPerPageOptions.map((opt) => (
              <option key={opt} value={opt} className="text-gray-900 bg-white">
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div className="text-sm font-semibold text-gray-600 whitespace-nowrap">
          {page * rowsPerPage + 1}–{Math.min((page + 1) * rowsPerPage, count)} sur {count}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!canPrev}
            onClick={() => onPageChange(page - 1)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${canPrev
              ? 'bg-white text-gray-800 border-gray-200 hover:bg-gray-50'
              : 'bg-gray-50 text-gray-400 border-gray-100 cursor-not-allowed'
              }`}
          >
            Précédent
          </button>
          <button
            type="button"
            disabled={!canNext}
            onClick={() => onPageChange(page + 1)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${canNext
              ? 'bg-blue-600 text-white border-blue-600 hover:bg-blue-700'
              : 'bg-blue-200 text-white border-blue-200 cursor-not-allowed'
              }`}
          >
            Suivant
          </button>
        </div>
      </div>
    </div>
  );
};

export default TablePaginationCustom;
