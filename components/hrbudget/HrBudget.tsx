"use client";

import React, { useEffect, useMemo, useState } from "react";
import Table from "@/components/sharedComponents/Table";
import { hrSalaryColumns, HrSalaryRow } from "./constant";
import { Loader } from "../sharedComponents/Loader";
import Dropdown, { DropdownOption } from "../sharedComponents/DropDown";
import { Department } from "../dashboard/costant";
import { getAllHrBudget, getDepartmentList } from "@/lib/request";
import HrSalaryBarChart from "./HrSalarayBarChart";
import { formatUSD } from "@/lib/utils";
import { TbUsers, TbCash, TbChartBar, TbPercentage } from "react-icons/tb";
import { useBudgetAllowedDepartments } from "@/lib/moduleVerifier";

const HrSalaryTable = () => {
  const budgetAllowedDepartments = useBudgetAllowedDepartments();
  const [isLoading, setIsLoading] = React.useState(true);
  const [departmentList, setDepartmentList] = React.useState<
    readonly Department[]
  >([]);
  const [hrbudgetData, setHrBudgetData] = React.useState<HrSalaryRow[]>([]);
  const [departmentFilter, setDepartmentFilter] = useState("");

  const normalize = React.useCallback((value: unknown): string => {
    if (typeof value !== "string") return "";
    return value
      .toUpperCase()
      .normalize("NFKD")
      .replace(/[^A-Z0-9]+/g, "");
  }, []);

  const isAllowedDepartment = React.useCallback(
    (row: any) => {
      if (typeof budgetAllowedDepartments === "undefined") return false;
      if (!budgetAllowedDepartments||!budgetAllowedDepartments.size) return true;
      const nameKey = normalize(row?.departmentName ?? row?.name);
      const codeKey = normalize(row?.departmentCode ?? row?.code);
      return budgetAllowedDepartments.has(nameKey) || budgetAllowedDepartments.has(codeKey);
    },
    [budgetAllowedDepartments, normalize],
  );

  /* -------------------- FETCH DATA (ONCE) -------------------- */
  useEffect(() => {
    const listOfDepartment = async () => {
      try {
        const departmentData = await getDepartmentList();
        setDepartmentList(departmentData);
      } catch (error) {
        console.log(error);
      } finally {
        setIsLoading(false);
      }
    };
    listOfDepartment();
  }, []);

  useEffect(() => {
    const getAllHrData = async () => {
      try {
        setIsLoading(true);
        const budgetData = await getAllHrBudget(departmentFilter);
        const rows = Array.isArray(budgetData) ? budgetData : [];
        setHrBudgetData(rows);
      } catch (error) {
        console.log(error);
      } finally {
        setIsLoading(false);
      }
    };
    getAllHrData();
  }, [departmentFilter, isAllowedDepartment]);

  const departmentOptions: DropdownOption<string>[] = useMemo(() => {
    const safeDepartments = Array.isArray(departmentList) ? departmentList : [];
    if (typeof budgetAllowedDepartments === "undefined") {
      return [{ label: "Tous les départements", value: "" }];
    }
    const scoped = safeDepartments.filter((d) => isAllowedDepartment(d));
    return [
      { label: "Tous les départements", value: "" },
      ...scoped.map((d) => ({
        label: d.name,
        value: d.code,
      })),
    ];
  }, [budgetAllowedDepartments, departmentList, isAllowedDepartment]);

  useEffect(() => {
    if (!budgetAllowedDepartments) return;
    if (!departmentFilter) return;

    const isAllowed = departmentOptions.some((o) => o.value === departmentFilter);
    if (!isAllowed) setDepartmentFilter("");
  }, [departmentFilter, departmentOptions, budgetAllowedDepartments]);

  // Calcul des totaux
  const totals = useMemo(() => {
    const data = Array.isArray(hrbudgetData) ? hrbudgetData : [];
    const totalBudget = data.reduce((s, r) => s + Number(r.hrSalaryBudget ?? 0), 0);
    const totalRealisation = data.reduce((s, r) => s + Number(r.hrSalaryRealisation ?? 0), 0);
    const percent = totalBudget > 0 ? Math.round((totalRealisation / totalBudget) * 100) : 0;
    const ecart = totalBudget - totalRealisation;
    return { totalBudget, totalRealisation, percent, ecart, count: data.length };
  }, [hrbudgetData]);

  return (
    <div className="w-full min-h-screen pt-4">
      <div className="backdrop-blur-md bg-white/20 border border-white/30 shadow-lg text-white w-full min-h-screen p-4 md:p-6">
        <div className="origin-top-left scale-[0.8] w-[125%]">
          {/* Header */}
          <div className="mb-6 flex items-start justify-between gap-4">
            <div className="inline-flex flex-col gap-0.5 bg-white/70 backdrop-blur-sm rounded-xl border border-gray-100/50 px-4 py-3 shadow-sm">
              <h1 className="text-gray-800 text-xl font-bold leading-tight">Budget Salarial RH</h1>
              <p className="text-[11px] text-gray-500">Prévision, réalisation par département</p>
            </div>
            <div className="bg-white/70 backdrop-blur-sm rounded-xl border border-gray-100/50 px-3 py-2 shadow-sm">
              <Dropdown
                value={departmentFilter}
                options={departmentOptions}
                onChange={setDepartmentFilter}
                variant="light"
              />
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
            <div className="rounded-2xl border border-white/20 bg-white/20 backdrop-blur-sm p-4 shadow-sm">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                  <TbCash className="w-4 h-4 text-emerald-600" />
                </div>
                <p className="text-[11px] text-gray-700">Budget Total</p>
              </div>
              <p className="text-xl font-extrabold tracking-tight text-gray-900">{formatUSD(totals.totalBudget)}</p>
            </div>
            <div className="rounded-2xl border border-white/20 bg-white/20 backdrop-blur-sm p-4 shadow-sm">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center">
                  <TbChartBar className="w-4 h-4 text-blue-600" />
                </div>
                <p className="text-[11px] text-gray-700">Réalisation</p>
              </div>
              <p className="text-xl font-extrabold tracking-tight text-gray-900">{formatUSD(totals.totalRealisation)}</p>
            </div>
            <div className="rounded-2xl border border-white/20 bg-white/20 backdrop-blur-sm p-4 shadow-sm">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-8 h-8 rounded-lg bg-amber-500/20 flex items-center justify-center">
                  <TbPercentage className="w-4 h-4 text-amber-600" />
                </div>
                <p className="text-[11px] text-gray-700">Taux d&apos;exécution</p>
              </div>
              <p className="text-xl font-extrabold tracking-tight text-gray-900">{totals.percent}%</p>
              <div className="mt-2 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-400 to-amber-500 rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, totals.percent)}%` }}
                />
              </div>
            </div>
            <div className="rounded-2xl border border-white/20 bg-white/20 backdrop-blur-sm p-4 shadow-sm">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-8 h-8 rounded-lg bg-purple-500/20 flex items-center justify-center">
                  <TbUsers className="w-4 h-4 text-purple-600" />
                </div>
                <p className="text-[11px] text-gray-700">Départements</p>
              </div>
              <p className="text-xl font-extrabold tracking-tight text-gray-900">{totals.count}</p>
            </div>
          </div>

          {/* Main Content - Graph & Table in column */}
          <div className="grid grid-cols-1 gap-4 mb-6">
            {/* Chart Section */}
            <div className="rounded-2xl border border-white/20 bg-white/10 backdrop-blur-sm p-5 shadow-sm">
              {isLoading ? (
                <div className="flex items-center justify-center h-[450px]">
                  <Loader />
                </div>
              ) : (
                <HrSalaryBarChart data={hrbudgetData} isLoading={isLoading} compact />
              )}
            </div>

            {/* Table Section */}
            <div className="rounded-2xl border border-white/20 bg-white/10 backdrop-blur-sm p-5 shadow-sm">
              <h3 className="text-sm font-semibold text-gray-800 mb-3 flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center">
                  <TbUsers className="w-3.5 h-3.5 text-white" />
                </span>
                Détails par département
              </h3>
              <div className="overflow-hidden rounded-xl bg-white/85 border border-gray-100/60">
                {isLoading ? (
                  <div className="p-6">
                    <Loader />
                  </div>
                ) : (
                  <div className="max-h-[450px] overflow-auto">
                    <Table
                      columns={hrSalaryColumns}
                      data={hrbudgetData}
                      emptyMessage="Aucune donnée disponible"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HrSalaryTable;
