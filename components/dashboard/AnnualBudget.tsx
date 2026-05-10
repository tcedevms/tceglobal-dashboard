"use client";

import React, { useEffect, useMemo, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { columns, Department, mapDepartmentChartData } from "./costant";
import {
  getCategoryRealisationPieChartData,
  getDepartmentBudgetShareData,
  getDepartmentPieChartData,
} from "../../utils/chart";
import { formatUSD } from "@/lib/utils";
import Dropdown, { DropdownOption } from "../sharedComponents/DropDown";
import Table from "../sharedComponents/Table";
import TablePaginationCustom from "../sharedComponents/Pagination";
import BudgetPieChart from "../sharedComponents/PieChart";
import { AnnualBudgetApiResponse, ReportRow } from "../../utils/interface";
import { Loader } from "../sharedComponents/Loader";
import { useBudgetAllowedDepartments } from "@/lib/moduleVerifier";
import {
  getannualBudget,
  getCategoryWiseData,
  getDepartmentList,
} from "@/lib/request";
import DepartmentBudgetChart from "./BarChart";
import { ChartModal } from "../sharedComponents/ChartModal";

const AnnualBudget = () => {
  const router = useRouter();
  const budgetAllowedDepartments = useBudgetAllowedDepartments();
  const [mounted, setMounted] = useState(false);
  const [openChart, setOpenChart] = useState<null | {
    data: any;
    title: string;
    description: string;
    type?: string;
    showDataType?: string;
  }>(null);
  const [selectedCategory] = React.useState<string>(""); // empty initially
  const [categoryData, setCategoryData] = React.useState<any[]>([]);
  const [, setSummary] = React.useState<any>(null);
  const [, setLoading] = React.useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);
  useEffect(() => {
    const fetchCategoryBudget = async () => {
      try {
        setLoading(true);

        const data = await getCategoryWiseData({
          categoryId: selectedCategory,
        });

        const categories = Array.isArray(data?.categories)
          ? data.categories
          : (data?.data?.categories ?? []);
        const normalizedCategories = Array.isArray(categories)
          ? categories
          : [];
        const normalizedSummary = data?.summary ?? data?.data?.summary ?? null;

        setCategoryData(normalizedCategories);
        setSummary(normalizedSummary);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchCategoryBudget();
  }, [selectedCategory]);
  /* -------------------- STATE (STABLE INITIAL SHAPE) -------------------- */
  const [annualBudget, setAnnualBudget] = useState<AnnualBudgetApiResponse>({
    totalAnnualAlldepartment: 0,
    departmentData: [],
    pagination: {
      page: 0,
      pageSize: 100,
      totalItems: 0,
      totalPages: 0,
    },
  });
  const [departmentList, setDepartmentList] = React.useState<
    readonly Department[]
  >([]);
  const [departmentFilter, setDepartmentFilter] = useState("all");

  const normalize = useCallback((value: unknown): string => {
    if (typeof value !== "string") return "";
    return value
      .toUpperCase()
      .normalize("NFKD")
      .replace(/[^A-Z0-9]+/g, "");
  }, []);

  const isAllowedDepartment = useCallback(
    (row: any) => {
      if (typeof budgetAllowedDepartments === "undefined") return false;
      if (!budgetAllowedDepartments||!budgetAllowedDepartments.size) return true;
      const nameKey = normalize(row?.departmentName);
      const codeKey = normalize(row?.departmentCode);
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
      }
    };
    listOfDepartment();
  }, []);

  useEffect(() => {
    const fetchAnnualBudget = async () => {
      try {
        const res = await getannualBudget({
          page: annualBudget.pagination.page || 1,
          pageSize: annualBudget.pagination.pageSize || 20,
          dept: departmentFilter,
        });

        setAnnualBudget({
          totalAnnualAlldepartment: res?.totalAnnualAlldepartment ?? 0,
          departmentData: Array.isArray(res?.departmentData)
            ? res.departmentData
            : [],
          pagination: {
            page: res?.pagination?.page ?? 0,
            pageSize: res?.pagination?.pageSize ?? 20,
            totalItems: res?.pagination?.totalItems ?? 0,
            totalPages: res?.pagination?.totalPages ?? 0,
          },
        });
      } catch (error) {
        console.error("Failed to fetch annual budget", error);

        //  fallback to safe empty state (NO CRASH)
        setAnnualBudget((prev) => ({
          ...prev,
          departmentData: [],
        }));
      }
    };

    fetchAnnualBudget();
  }, [
    departmentFilter,

    annualBudget.pagination.page,
    annualBudget.pagination.pageSize,
  ]);

  const { pagination } = annualBudget;

  const setPage = useCallback((newPage: number) => {
    setAnnualBudget((prev) => ({
      ...prev,
      pagination: {
        ...prev.pagination,
        page: newPage,
      },
    }));
  }, []);

  const setRowsPerPage = useCallback((newPageSize: number) => {
    setAnnualBudget((prev) => ({
      ...prev,
      pagination: {
        ...prev.pagination,
        pageSize: newPageSize,
        page: 0,
        totalPages: Math.ceil(prev.pagination.totalItems / newPageSize),
      },
    }));
  }, []);

  /* -------------------- RESET PAGE -------------------- */
  useEffect(() => {
    setPage(0);
  }, [departmentFilter, setPage]);

  /* -------------------- FILTER + SORT (ONE PASS) -------------------- */
  const processedData = useMemo(() => {
    const data = Array.isArray(annualBudget.departmentData)
      ? annualBudget.departmentData
      : [];

    const scoped = data.filter((item) => isAllowedDepartment(item));

    return scoped.filter(
      (item) =>
        departmentFilter === "all" || item.departmentCode === departmentFilter,
    );
  }, [annualBudget.departmentData, departmentFilter, isAllowedDepartment]);

  /* -------------------- PAGINATION -------------------- */
  const paginatedData = useMemo(() => {
    const start = pagination.page * pagination.pageSize;

    return processedData.slice(start, start + pagination.pageSize);
  }, [processedData, pagination.page, pagination.pageSize]);

  /* -------------------- DROPDOWN OPTIONS -------------------- */
  const departmentOptions: DropdownOption<string>[] = useMemo(() => {
    const safeDepartments = Array.isArray(departmentList) ? departmentList : [];
    const scoped = safeDepartments.filter((d) => isAllowedDepartment(d));

    return [
      { label: "Toutes les directions", value: "all" },
      ...scoped.map((d) => ({
        label: d.name,
        value: d.code,
      })),
    ];
  }, [departmentList, isAllowedDepartment]);

  useEffect(() => {
    if (!budgetAllowedDepartments) return;
    if (departmentFilter === "all") return;

    const isAllowed = departmentOptions.some((o) => o.value === departmentFilter);
    if (!isAllowed) setDepartmentFilter("all");
  }, [departmentFilter, departmentOptions, budgetAllowedDepartments]);

  /* -------------------- PIE CHART DATA -------------------- */
  const pieChartData = useMemo(
    () =>
      getDepartmentBudgetShareData(
        processedData,
        processedData.reduce((s, r) => s + Number((r as any)?.budget ?? 0), 0),
      ),
    [processedData],
  );
  const realisationPieChartData = useMemo(
    () => getDepartmentPieChartData(processedData),
    [processedData],
  );

  const totals = useMemo(() => {
    const data = Array.isArray(processedData) ? processedData : [];
    const totalBudget = data.reduce((s, r) => s + Number(r.budget ?? 0), 0);
    const totalRealisation = data.reduce(
      (s, r) => s + Number(r.realisation ?? 0),
      0,
    );
    const percent =
      totalBudget > 0 ? Math.round((totalRealisation / totalBudget) * 100) : 0;
    return { totalBudget, totalRealisation, percent };
  }, [processedData]);
  /* -------------------- HANDLERS (STABLE) -------------------- */
  const handleNavigate = useCallback(
    (row: ReportRow) => {
      router.push(
        `/departmetwise-budget?departmentName=${encodeURIComponent(
          row.departmentCode,
        )}`,
      );
    },
    [router],
  );

  const isLoading =
    annualBudget.departmentData.length === 0 && !departmentList.length;
  if (!mounted) {
    return (
      <div className="mt-14 pb-12">
        <div className="rounded-xl p-6 text-white">
          <Loader />
        </div>
      </div>
    );
  }
  const categoryRealisationPieData =
    getCategoryRealisationPieChartData(categoryData);
  const chartData = mapDepartmentChartData(processedData);
  /* -------------------- RENDER -------------------- */
  return (
    <div className="w-full min-h-screen pt-10">
      <div className="backdrop-blur-md bg-white/20 border border-white/30 shadow-lg text-white w-full min-h-screen p-4 md:p-6 pt-56">
        <div className="origin-top-left scale-[0.8] w-[125%]">
          <div className="mb-6 flex items-start justify-between gap-4">
            <div className="inline-flex flex-col gap-0.5 bg-white/70 backdrop-blur-sm rounded-xl border border-gray-100/50 px-4 py-3 shadow-sm">
              <h1 className="text-gray-800 text-xl font-bold leading-tight">
                Budget annuel par direction
              </h1>
              <p className="text-[11px] text-gray-500">
                Prévision, réalisation, écart
              </p>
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

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            <div className="rounded-2xl border border-white/20 bg-white/20 backdrop-blur-sm p-4 shadow-sm">
              <p className="text-[11px] text-gray-700">Budget total</p>
              <p className="text-2xl font-extrabold tracking-tight text-gray-900">
                {formatUSD(annualBudget.totalAnnualAlldepartment)}
              </p>
            </div>
            <div className="rounded-2xl border border-white/20 bg-white/20 backdrop-blur-sm p-4 shadow-sm">
              <p className="text-[11px] text-gray-700">Réalisation</p>
              <p className="text-2xl font-extrabold tracking-tight text-gray-900">
                {formatUSD(totals.totalRealisation)}
              </p>
            </div>
            <div className="rounded-2xl border border-white/20 bg-white/20 backdrop-blur-sm p-4 shadow-sm">
              <p className="text-[11px] text-gray-700">Taux d’exécution</p>
              <p className="text-2xl font-extrabold tracking-tight text-gray-900">
                {totals.percent}%
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-6 mb-6">
            {/* ===== Row 1: Department Budget Chart ===== */}
            <div className="rounded-2xl border border-white/20 bg-white/10 backdrop-blur-sm p-4 shadow-sm min-h-[460px]">
              {isLoading ? (
                <Loader />
              ) : (
                <DepartmentBudgetChart data={chartData} />
              )}
            </div>

            {/* ===== Row 2: Three Pie Charts in One Row ===== */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div
                onClick={() =>
                  setOpenChart({
                    data: pieChartData,
                    title: "Répartition budget",
                    description: "Part du budget annuel",
                  })
                }
                className="cursor-pointer rounded-2xl border border-white/20 bg-white/10 p-2 backdrop-blur-sm shadow-sm min-h-[480px] hover:ring-2 hover:ring-blue-400"
              >
                {isLoading ? (
                  <Loader />
                ) : (
                  <BudgetPieChart
                    data={pieChartData}
                    title="Répartition budget"
                    description="Part du budget annuel"
                    className="h-full"
                  />
                )}
              </div>

              <div
                onClick={() =>
                  setOpenChart({
                    data: realisationPieChartData,
                    title: "Répartition réalisation",
                    description: "Part de la réalisation",
                    type: "realization",
                    showDataType: "percentage",
                  })
                }
                className="cursor-pointer rounded-2xl border border-white/20 bg-white/10 p-2 backdrop-blur-sm shadow-sm min-h-[480px]"
              >
                {isLoading ? (
                  <Loader />
                ) : (
                  <BudgetPieChart
                    data={realisationPieChartData}
                    type="realization"
                    showDataType="percentage"
                    title="Répartition réalisation"
                    description="Part de la réalisation"
                    className="h-full"
                  />
                )}
              </div>

              <div
                onClick={() =>
                  setOpenChart({
                    data: categoryRealisationPieData,
                    title: "Réalisation par catégorie",
                    description: "Part de la réalisation totale par catégorie",
                    type: "realization",
                    showDataType: "percentage",
                  })
                }
                className="cursor-pointer rounded-2xl border border-white/20 bg-white/10  backdrop-blur-sm shadow-sm min-h-[480px]"
              >
                {isLoading ? (
                  <Loader />
                ) : (
                  <BudgetPieChart
                    data={categoryRealisationPieData}
                    type="realization"
                    showDataType="percentage"
                    title="Réalisation par catégorie"
                    description="Part de la réalisation totale par catégorie"
                    className="h-full"
                    size={120}
                  />
                )}
              </div>
            </div>

            {/* ===== Row 3: Table ===== */}
            <div className="rounded-2xl border border-white/20 bg-white/10 backdrop-blur-sm p-4 shadow-sm">
              {isLoading ? (
                <Loader />
              ) : (
                <div className="overflow-hidden rounded-xl bg-white/85 border border-gray-100/60">
                  <div className="max-h-[800px] overflow-auto">
                    <Table
                      columns={columns}
                      data={paginatedData}
                      handleNavigate={handleNavigate}
                      totalOverrides={{ budget: annualBudget.totalAnnualAlldepartment }}
                    />
                  </div>
                  <TablePaginationCustom
                    count={pagination.totalItems}
                    page={pagination.page}
                    rowsPerPage={pagination.pageSize}
                    onPageChange={setPage}
                    onRowsPerPageChange={setRowsPerPage}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      <ChartModal isOpen={!!openChart} onClose={() => setOpenChart(null)}>
        {openChart && (
          <BudgetPieChart
            data={openChart.data}
            title={openChart.title}
            description={openChart.description}
            type={openChart.type}
            showDataType={openChart.showDataType}
            className="h-full"
            size={180}
          />
        )}
      </ChartModal>
    </div>
  );
};

export default AnnualBudget;
