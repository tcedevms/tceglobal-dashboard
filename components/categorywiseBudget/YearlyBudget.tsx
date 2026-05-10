"use client";

import React from "react";
import { Loader } from "../sharedComponents/Loader";
import { calculatePercentageofbudget, formatUSD } from "@/lib/utils";
import { addNumbersSafely } from "./constant";

const YearlyBudgetTable = ({ categoryData, loading }: any) => {

  return (
    <div className="bg-white rounded-xl shadow-md">
      <div className="overflow-x-auto rounded-xl">
        <table className="min-w-full border-collapse text-sm text-gray-900">
          {/* HEADER */}
          <thead className="bg-slate-900 text-gray">
            <tr>
              <th className="px-4 py-3 text-left border">Category</th>
              <th className="px-4 py-3 text-left border">Department</th>
              <th className="px-4 py-3 text-right border">Budget</th>
              <th className="px-4 py-3 text-right border">Réalisation</th>
              <th className="px-4 py-3 text-center border">Progress</th>
            </tr>
          </thead>

          {/* BODY */}
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className="py-10 text-center">
                  <Loader />
                </td>
              </tr>
            ) : (
              categoryData?.map((category: any) => {
                return(
                <React.Fragment key={category.categoryId}>
                  {/* CATEGORY ROW */}
                  <tr className="bg-gray-100 font-semibold">
                    <td className="px-4 py-3 border">
                      {category.categoryName}
                    </td>
                    <td colSpan={4} className="px-4 py-3 border bg-gray-100" />
                   
                  </tr>

                  {/* DEPARTMENTS */}
                  {category?.departments?.map((dept: any) => (
                    <tr
                      key={dept.departmentId}
                      className="border"
                    >
                      <td className="px-4 py-3 border"></td>

                      <td className="px-4 py-3 border font-medium">
                        {dept.departmentCode} - {dept.departmentName}
                      </td>

                      <td className="px-4 py-3 border text-right">
                        {addNumbersSafely(dept.budget,dept.hr)}
                      </td>

                      <td className="px-4 py-3 border text-right">
                        {formatUSD(dept.realisation)}
                      </td>

                      <td className="px-4 py-3 border text-center font-semibold">
                        {calculatePercentageofbudget(
                          dept.realisation,
                          dept.budget
                        )}
                      </td>
               
                    </tr>
                    
                  ))}
                      <tr className="font-bold text-lg bg-gray-50">
                    <td colSpan={2} className="px-4 py-3 border">
                      Total
                    </td>

                    <td className="px-4 py-3 border text-right">
                      {addNumbersSafely(category.totalBudget, category.hr)}
                    </td>

                    <td className="px-4 py-3 border text-right">
                      {formatUSD(category.realisation)}
                    </td>

                    <td className="px-4 py-3 border text-center">
                      {calculatePercentageofbudget(
                        category.realisation,
                    
                          category.totalBudget+
                          category.hr
                        
                      )}
                    </td>
                  </tr>
                </React.Fragment>
              )}
            )
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default YearlyBudgetTable;
