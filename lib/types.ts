export interface Marche {
  id: number;
  intitule: string;
  service: string | { nom?: string; label?: string; [key: string]: any };
  montant: string;
  type: string;
  mode: string;
  deadline: string;
  createdAt: string;
  updatedAt: string;
  [key: string]: any;
}

export interface GetAnnualBudgetParams {
  page: number;
  pageSize: number;
  dept?: string;
  sortBy?: "departmentName" | "percentage";
  sortOrder?: "asc" | "desc";
}
export type GetTransactionParams = {
  page: number;
  limit: number;
  activityId: number; // ✅ moved to path
  month?: number; // ✅ optional
};
export interface GetMonthlyDepartmentDataParams {
  departmentCode: string;
  year: number;

  period?: string;
  start?: string; // "YYYY/MM/DD"
  end?: string; // "YYYY/MM/DD"
}


export interface CreateGoogleSheetConfigPayload {
  name: string;
  sheet_url: string;
  worksheet_name: string;
  auth_type: string;
  is_active: boolean;
}
export interface GoogleSheetConfig {
  id: number;
  name: string;
  sheet_url: string;
  worksheet_name: string;
  auth_type: string;
  is_active: boolean;
  last_sync_at?: string;
}
export interface OverallStats {
  total_syncs: string;
  records_fetched: number;
  records_inserted: number;
  records_updated: number;
  records_skipped: number;
  success_count: number;
  failed_count: number;
}

export interface ConfigStats {
  id: number;
  name: string;
  worksheet_name: string;
  last_sync_at: string | null;
  last_sync_status: string;
  total_syncs: string;
  records_fetched: number;
  records_inserted: number;
  records_updated: number;
  records_skipped: number;
  success_count: number;
  failed_count: number;
  last_success_at: string | null;
  last_failed_at: string | null;
}

export interface SyncDashboardResponse {
  generated_at: string;
  since: string;
  overall: OverallStats;
  perConfig: ConfigStats[];
}
export type PeriodType = "current" | "last_month" | "quarter" | "custom" | "";
