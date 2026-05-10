"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import BudgetSalaryBarChart from "@/components/sharedComponents/BarChart";
import OOBComboChart from "@/components/sharedComponents/LinearChart";
import {
  getDepartmentList,
  getMontlyDepartmentData,
  getTransactionsByDepartment,
} from "@/lib/request";
import { Loader } from "@/components/sharedComponents/Loader";
import { buildMonthlyComboChartData, formatUSD } from "@/lib/utils";
import Dropdown, { DropdownOption } from "../sharedComponents/DropDown";
import ActivityVsRealisationChart from "./ActivityRealisedChart";
import { Department } from "../dashboard/costant";
import TablePaginationCustom from "../sharedComponents/Pagination";
import Modal from "../sharedComponents/Modal";

type PeriodType = "current" | "last_month" | "quarter" | "custom" | "";

type MonthlyValue = {
  budget: number;
  realisation: number;
};

type Activity = {
  activity: string;
  monthly: Record<string, MonthlyValue>;
};

type DepartmentBudget = {
  departmentCode: string;
  departmentName: string;
  year: number;
  totalBudget: number;
  salaryAmount: number;
  activities: Activity[];
};
type ActivityChartData = {
  activity: string;
  budget: number;
  realisation: number;
};

const buildActivityChartData = (
  activities: Activity[],
): ActivityChartData[] => {
  return activities.map((a) => {
    let totalBudget = 0;
    let totalRealisation = 0;

    Object.values(a.monthly).forEach((m) => {
      totalBudget += m.budget ?? 0;
      totalRealisation += m.realisation ?? 0;
    });

    return {
      activity: a.activity,
      budget: totalBudget,
      realisation: totalRealisation,
    };
  });
};

const percentage = (budget: number, realisation: number) =>
  budget > 0 ? Math.round((realisation / budget) * 100) : 0;

const Page = () => {
  const searchParams = useSearchParams();
  const departmentName = searchParams.get("departmentName") ?? "";
  const [period, setPeriod] = useState<PeriodType>("");
  const [activityFilter, setActivityFilter] = useState<string>("all");
  const [openTransactions, setOpenTransactions] = React.useState(false);
  const [departmentList, setDepartmentList] = React.useState<
    readonly Department[]
  >([]);
  const [transactionLoding, setTransactionLoding] = React.useState(false);
  const [monthNumber, setMonthNumber] = React.useState<number | null>(null);
  const [start] = React.useState("2026-01-01");
  const [end] = React.useState(Date.now());
  const [activitydata, setActivityData] = React.useState<null | number>(null);
  const [transactionPagination, setTransactionPagination] = useState({
    page: 0,
    pageSize: 10,
    totalItems: 0,
    totalPages: 0,
  });

  const [transactions, setTransactions] = useState<any[]>([]);

  const [departmentFilter, setDepartmentFilter] = useState(departmentName);

  const [data, setData] = useState<DepartmentBudget | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const formatDate = (date) => {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}/${month}/${day}`;
  };
  const getMonthNumberFromLabel = (label: string): number => {
    // "Jan 2026"
    const [monthName] = label.split(" ");

    const monthMap: Record<string, number> = {
      Jan: 1,
      Feb: 2,
      Mar: 3,
      Apr: 4,
      May: 5,
      Jun: 6,
      Jul: 7,
      Aug: 8,
      Sep: 9,
      Oct: 10,
      Nov: 11,
      Dec: 12,
    };

    const monthNumber = monthMap[monthName];

    if (!monthNumber) {
      throw new Error(`Invalid month label: ${label}`);
    }

    return monthNumber;
  };
  const buildMonthlyParams = ({ departmentCode, start, end, period }) => {
    const params: any = {
      departmentCode,
      start,
      end,
    };

    // send period ONLY if selected
    if (period && period !== "") {
      params.period = period;
    }

    return params;
  };
  useEffect(() => {
    if (!departmentFilter || departmentFilter === "all") return;

    const fetchMontlyData = async () => {
      setLoading(true);
      setError(false);

      try {
        const params = buildMonthlyParams({
          departmentCode: departmentFilter,
          start: formatDate(start),
          end: formatDate(end),
          period,
        });

        const response = await getMontlyDepartmentData(params);
        setData(response ?? null);
      } catch (err) {
        console.error(err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchMontlyData();
  }, [departmentFilter, start, end, period]);

  useEffect(() => {
    if (!departmentFilter || departmentFilter === "all") return;
    if (!activitydata) return;

    const fetchTransactions = async () => {
      setTransactions([]);
      setTransactionLoding(true);
      try {
        const transactionResponse = await getTransactionsByDepartment({
          page: transactionPagination.page + 1, // API is 1-based
          limit: transactionPagination.pageSize,

          activityId: activitydata,
          ...(monthNumber && { month: monthNumber }), // only if exists
        });

        //  Data mapping
        setTransactions(
          Array.isArray(transactionResponse?.data)
            ? transactionResponse.data
            : [],
        );

        //  Pagination mapping
        setTransactionPagination((prev) => ({
          ...prev,
          totalItems: transactionResponse?.pagination?.totalItems ?? 0,
          totalPages: transactionResponse?.pagination?.totalPages ?? 0,
        }));
      } catch (err) {
        console.error("Failed to fetch transactions", err);
      } finally {
        setTransactionLoding(false);
      }
    };

    fetchTransactions();
  }, [
    activitydata,
    monthNumber,
    transactionPagination.page,
    transactionPagination.pageSize,
  ]);

  const activityOptions = useMemo(() => {
    if (!data?.activities) return [];

    return [
      { label: "Toutes les activités", value: "all" },
      ...data.activities.map((a) => ({
        label: a.activity,
        value: a.activity,
      })),
    ];
  }, [data?.activities]);
  const filteredActivities = useMemo(() => {
    if (!data?.activities) return [];

    if (activityFilter === "all") {
      return data.activities;
    }

    return data.activities.filter(
      (activity) => activity.activity === activityFilter,
    );
  }, [data?.activities, activityFilter]);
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
  const departmentOptions: DropdownOption<string>[] = useMemo(() => {
    const safeDepartments = Array.isArray(departmentList) ? departmentList : [];

    return [
      { label: "Tous les Direction", value: "all" },
      ...safeDepartments.map((d) => ({
        label: d.name,
        value: d.code,
      })),
    ];
  }, [departmentList]);
  const PERIOD_OPTIONS: readonly DropdownOption<PeriodType>[] = [
    { label: "Mois en cours", value: "current" },
    { label: "Mois précédent", value: "last_month" },
    { label: "Trimestre en cours", value: "quarter" },
    { label: "Année en cours", value: "custom" },
  ];

  const activityChartData = useMemo(() => {
    if (!data?.activities) return [];
    return buildActivityChartData(data.activities);
  }, [data?.activities]);
  const months = useMemo(() => {
    if (!data?.activities?.length) return [];

    const monthSet = new Set<string>();

    data.activities.forEach((activity) => {
      Object.keys(activity.monthly).forEach((month) => {
        monthSet.add(month);
      });
    });

    const MONTH_ORDER = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];

    return Array.from(monthSet).sort((a, b) => {
      const [mA, yA] = a.split(" ");
      const [mB, yB] = b.split(" ");

      if (yA !== yB) return Number(yA) - Number(yB);
      return MONTH_ORDER.indexOf(mA) - MONTH_ORDER.indexOf(mB);
    });
  }, [data?.activities]);
  const comboChartData = useMemo(() => {
    if (!data?.activities) return [];
    return buildMonthlyComboChartData(data.activities).map((row: any) => ({
      ...row,
      percentage: percentage(row.budget ?? 0, row.realisation ?? 0),
    }));
  }, [data?.activities]);
  useEffect(() => {
    setTransactionPagination((prev) => ({
      ...prev,
      page: 0,
    }));
  }, [departmentFilter]);
  const setTransactionPage = (page: number) => {
    setTransactionPagination((prev) => ({
      ...prev,
      page,
    }));
  };

  const setTransactionRowsPerPage = (pageSize: number) => {
    setTransactionPagination((prev) => ({
      ...prev,
      pageSize,
      page: 0,
    }));
  };
  const handlePopOpen = (data: any, month: string) => {
    const monthNumber = getMonthNumberFromLabel(month);
    setMonthNumber(monthNumber);
    setActivityData(data.id);
    setOpenTransactions(true);
  };
  /* ---------- LOADER ---------- */
  if (loading) {
    return (
      <div className="w-full min-h-screen text-gray-900 flex justify-center">
        <Loader
          className="text-gray-900"
          title="Données mensuelles par département"
        />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="w-full min-h-screen text-gray-900 text-center">
        <h1 className="text-xl font-bold text-red-400">
          Aucune donnée trouvée
        </h1>
      </div>
    );
  }
  const { year, totalBudget, salaryAmount } = data;

  return (
    <div className="w-full min-h-screen text-gray-900">
      <h1 className="text-2xl font-bold mb-2 text-gray-900">
        Budget mensuel – {departmentFilter} {year}
      </h1>

      <p className="text-gray-600 mb-6">
        Analyse mensuelle du budget et des réalisations par activité
      </p>
      <div className="flex flex-wrap items-center justify-start gap-3 mb-4">
        <Dropdown
          value={period}
          options={PERIOD_OPTIONS}
          onChange={setPeriod}
          variant="light"
        />
        <Dropdown
          value={departmentFilter}
          options={departmentOptions}
          onChange={setDepartmentFilter}
          placeholder="Filtrer par département"
          variant="light"
        />
        <Dropdown
          value={activityFilter}
          options={activityOptions}
          onChange={setActivityFilter}
          placeholder="Filtrer par activité"
          variant="light"
        />
      </div>
      {openTransactions ? (
        <Modal
          open={openTransactions}
          onClose={() => setOpenTransactions(false)}
          title="Détails de réalisation"
        >
          <div className="bg-white/70 border border-gray-100/60 shadow-sm flex flex-col h-full">
            <div className="flex-1 overflow-y-auto px-6">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 sticky top-0 z-10">
                  <tr>
                    <th className="px-3 py-2 text-left">Sr No</th>
                    <th className="px-3 py-2 text-left">Date</th>
                    <th className="px-3 py-2 text-left">Centre de coût</th>
                    <th className="px-3 py-2 text-left">Reference</th>
                    <th className="px-3 py-2 text-left">Description</th>
                    <th className="px-3 py-2 text-right">Montant</th>
                  </tr>
                </thead>
                <tbody>
                  {transactionLoding ? (
                    <tr>
                      <td colSpan={6} className="px-3 py-4 text-center">
                        Chargement...
                      </td>
                    </tr>
                  ) : transactions.length ? (
                    transactions.map((t, index) => (
                      <tr key={t.id} className="border-t">
                        <td className="px-3 py-2">{index + 1}</td>

                        <td className="px-3 py-2">
                          {new Date(t.createdAt).toLocaleDateString()}
                        </td>

                        <td className="px-3 py-2">{t.centre?.costCenter}</td>
                        <td className="px-3 py-2">{t?.ref}</td>
                        <td className="px-3 py-2">{t.centre?.descriptionCc}</td>

                        <td className="px-3 py-2 text-right">
                          {formatUSD(t.depense)}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-3 py-4 text-center text-gray-500"
                      >
                        Aucun enregistrement trouvé pour cette activité.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="border-t sticky bottom-0">
              <TablePaginationCustom
                count={transactionPagination.totalItems}
                page={transactionPagination.page}
                rowsPerPage={transactionPagination.pageSize}
                onPageChange={setTransactionPage}
                onRowsPerPageChange={setTransactionRowsPerPage}
              />
            </div>
          </div>
        </Modal>
      ) : (
        <>
          <div className="bg-white/70 backdrop-blur-sm rounded-2xl border border-gray-100/60 shadow-sm overflow-hidden">
            <div className="overflow-x-auto text-gray-900">
              <table className="w-full table-fixed border-collapse text-sm bg-white/70">
                <thead className="bg-white/80 text-gray-900">
                  <tr>
                    <th className="sticky left-0 z-30 bg-white px-3 py-3 text-left w-[360px] whitespace-normal break-words shadow-[2px_0_6px_rgba(0,0,0,0.08)] border border-black/10">
                      Activité
                    </th>

                    {months.map((month) => (
                      <th
                        key={month}
                        className="px-3 py-3 text-center w-[160px] border border-black/10 font-semibold"
                      >
                        {month}
                      </th>
                    ))}

                    <th className="px-3 py-3 text-center w-[160px] border border-black/10 font-semibold">
                      Total
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {filteredActivities?.map((activity: any) => {
                    let totalBudget = 0;
                    let totalRealisation = 0;
                    let totalPercentage = 0;
                    const lengthoftheMonth = Object.keys(
                      activity?.monthly || {},
                    ).length;
                    return (
                      <tr
                        key={activity.activity}
                        className="border border-black/10"
                      >
                        <td className="sticky left-0 z-20 border px-3 py-3 font-semibold min-w-[160px] max-w-[180px] whitespace-normal break-words">
                          {activity.activity}
                        </td>

                        {months?.map((month) => {
                          const data = activity.monthly[month] || {
                            budget: 0,
                            realisation: 0,
                          };

                          totalBudget += data.budget;
                          totalRealisation += data.realisation;
                          const pct = percentage(data.budget, data.realisation);
                          totalPercentage += pct;
                          totalPercentage = Math.round(
                            totalPercentage / lengthoftheMonth,
                          );
                          return (
                            <td key={month} className="px-3 py-3 w-[160px]">
                              <div className="rounded-lg border shadow-md p-3 text-center">
                                <div
                                  className={`text-lg font-bold mt-2 ${
                                    pct > 90
                                      ? "text-red-400"
                                      : pct > 75
                                        ? "text-yellow-400"
                                        : "text-green-400"
                                  }`}
                                >
                                  {pct}%
                                </div>
                                <div className="h-px bg-white/20 my-1" />

                                <div className="text-md text-gray-800">
                                  Budget
                                </div>
                                <div className="text-lg font-semibold mt-1">
                                  {formatUSD(data.budget)}
                                </div>

                                <div className="text-md text-gray-800 mt-1">
                                  Réalisé
                                </div>

                                <div
                                  className="text-lg font-semibold mt-1 cursor-pointer hover:underline"
                                  onClick={() => {
                                    handlePopOpen(activity, month);
                                  }}
                                >
                                  {formatUSD(data.realisation)}
                                </div>
                              </div>
                            </td>
                          );
                        })}

                        {lengthoftheMonth > 1 && (
                          <td className="px-3 py-3 w-[160]">
                            <div className="rounded-lg border shadow-md p-3 text-center">
                              {/* Percentage */}
                              <div
                                className={`text-lg font-bold mt-2 ${
                                  totalPercentage > 90
                                    ? "text-red-400"
                                    : totalPercentage > 75
                                      ? "text-yellow-400"
                                      : "text-green-400"
                                }`}
                              >
                                {totalPercentage}%
                              </div>

                              {/* SAME divider (you missed this before) */}
                              <div className="h-px bg-white/20 my-1" />

                              {/* Budget */}
                              <div className="text-md text-gray-800">
                                Budget
                              </div>
                              <div className="text-lg font-semibold mt-1">
                                {formatUSD(totalBudget)}
                              </div>

                              {/* Réalisé */}
                              <div className="text-md text-gray-800 mt-1">
                                Réalisé
                              </div>
                              <div className="text-lg font-semibold mt-1">
                                {formatUSD(totalRealisation)}
                              </div>
                            </div>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="mt-4 p-4 flex gap-4">
              <BudgetSalaryBarChart
                salaryData={{
                  name: `Budget ${year}`,
                  budget: totalBudget,
                  salary: salaryAmount,
                }}
              />
              <OOBComboChart data={comboChartData} />
            </div>
          </div>
          <div className="py-12 my-12">
            <ActivityVsRealisationChart data={activityChartData} />
          </div>
        </>
      )}
    </div>
  );
};

export default Page;
