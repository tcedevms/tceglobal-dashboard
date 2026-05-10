export type ReportRow = {
  id: string;
  departmentName: string;
  activity: string;
  budget: number;
  realisation: number;
  percentage: number;
  departmentCode:string
  hr:number
};
export interface PaginationData {
  page: number;        // current page (0-based)
  pageSize: number;    // rows per page
  totalItems: number;  // total records
  totalPages: number;  // Math.ceil(totalItems / pageSize)
}


export type AnnualBudgetApiResponse = {
  totalAnnualAlldepartment: number;
  departmentData: ReportRow[];
  pagination: PaginationData;
};


// utils/interface.ts

export interface TransactionCentre {
  id: number;
  costCenter: string;
  descriptionCc: string;
}

export interface TransactionRow {
  id: number;
  createdAt: string;
  depense: number;
  devise: string;
  centreId: number;
  centre: TransactionCentre;
}

export interface TransactionApiResponse {
  data: TransactionRow[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
}
