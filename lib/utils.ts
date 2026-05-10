export function formatCurrency(amount: number | string): string {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(num);
}

export function formatUSD(amount: number | string): string {
  const num = typeof amount === 'string' ? Number(amount) : amount;
  const safe = Number.isFinite(num as number) ? (num as number) : 0;
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(safe);
}

export function calculatePercentageofbudget(realisation: number, budget: number): number {
  
  const r = Number(realisation) || 0;
  const b = Number(budget) || 0;
  if (b <= 0) return 0;
return Number(((r / b) * 100).toFixed(2));
}

export function buildMonthlyComboChartData(
  activities: Array<{ monthly: Record<string, { budget: number; realisation: number }> }>
): Array<{ month: string; budget: number; realisation: number }> {
  const monthMap = new Map<string, { budget: number; realisation: number }>();

  for (const activity of activities || []) {
    const monthly = activity?.monthly || {};
    for (const [month, values] of Object.entries(monthly)) {
      const current = monthMap.get(month) || { budget: 0, realisation: 0 };
      current.budget += Number(values?.budget ?? 0) || 0;
      current.realisation += Number(values?.realisation ?? 0) || 0;
      monthMap.set(month, current);
    }
  }

  return Array.from(monthMap.entries())
    .map(([month, totals]) => ({ month, budget: totals.budget, realisation: totals.realisation }))
    .sort((a, b) => a.month.localeCompare(b.month));
}

export interface Direction {
  direction: string;
  totalActivity: number;
  closedActivity: number;
  totalSub: number;
  closedSub: number;
  progression: number;
  kpi2: number;
  kpi2_percent: number;
  kpi3: number;
  kpi3_percent: number;
  kpi5_percent: number;
}
export interface KPI {
  title: string;
  value: string;
  change: number;
  trend: "up" | "down" | "neutral";
  periodLabel: string;
  color: string;
}
/**
 * Group directions by their general direction
 */
export function groupDirectionsByGeneral(
  directions: Direction[],
  generalDirections: { id: string; name: string; directions: string[] }[]
) {
  const groupedData: Record<string, Direction[]> = {};

  // Initialize with empty arrays for each general direction
  generalDirections.forEach(gd => {
    groupedData[gd.name] = [];
  });

  // Group directions
  directions.forEach(direction => {
    // Find which general direction this belongs to
    const generalDirection = generalDirections.find(gd =>
      gd?.directions?.includes(direction?.direction)
    );

    if (generalDirection) {
      if (!groupedData[generalDirection.name]) {
        groupedData[generalDirection.name] = [];
      }
      groupedData[generalDirection.name].push(direction);
    } else {
      // For directions not in any general direction, put in "Others"
      if (!groupedData["Direction Générale"]) {
        groupedData["Direction Générale"] = [];
      }
      groupedData["Direction Générale"].push(direction);
    }
  });

  return groupedData;
}

/**
 * Generate KPIs from a direction
 */
export function generateKPIsFromDirection(direction: Direction): KPI[] {
  const kpis: KPI[] = [];

  // Activity Completion Rate
  const completionRate = direction.closedActivity / (direction.totalActivity || 1) * 100;
  kpis.push({
    title: "Activités complétées",
    value: `${completionRate.toFixed(1)}%`,
    change: completionRate - 50, // Assuming 50% is the baseline
    trend: completionRate >= 50 ? "up" : "down",
    periodLabel: "vs objectif",
    color: completionRate >= 75 ? "green" : completionRate >= 50 ? "blue" : "red"
  });

  // Progression
  kpis.push({
    title: "Progression",
    value: `${direction.progression.toFixed(1)}%`,
    change: direction.progression - 50, // Assuming 50% is the baseline
    trend: direction.progression >= 50 ? "up" : "down",
    periodLabel: "global",
    color: direction.progression >= 75 ? "green" : direction.progression >= 50 ? "blue" : "red"
  });

  // KPI3 if available
  if (direction.kpi3_percent !== undefined) {
    kpis.push({
      title: "KPI 3",
      value: `${direction.kpi3_percent.toFixed(1)}%`,
      change: direction.kpi3_percent - 50,
      trend: direction.kpi3_percent >= 50 ? "up" : "down",
      periodLabel: "performance",
      color: direction.kpi3_percent >= 75 ? "green" : direction.kpi3_percent >= 50 ? "amber" : "red"
    });
  }

  return kpis;
}

/**
 * Create a mock manager for direction
 */
export function createManagerFromDirection(direction: Direction): {
  name: string;
  title: string;
  photoUrl: string;
  department: string;
} {
  // In a real app, you'd get this from an API
  return {
    name: `Responsable ${direction.direction}`,
    title: direction.direction,
    photoUrl: "/Avatar-PNG-Image.png", // Default avatar
    department: direction.direction
  };
}