export const CustomBarTooltip = ({ active, payload }: any) => {
  if (!active || !payload || !payload.length) return null;

  const { name, budget, salary } = payload[0].payload;
  const remaining = budget - salary;
  const salaryPct = budget > 0 ? Math.round((salary / budget) * 100) : 0;

  return (
    <div className="bg-white text-black text-xs rounded-lg shadow-lg border px-3 py-2">
      <p className="font-semibold mb-1">{name}</p>

      <p>
        💼 Budget total :{" "}
        <b>${budget.toLocaleString("en-US")}</b>
      </p>

      <p>
        👤 Masse salariale :{" "}
        <b>${salary.toLocaleString("en-US")}</b>
      </p>

      <p>
        📉 Budget restant :{" "}
        <b>${remaining.toLocaleString("en-US")}</b>
      </p>

      <p>
        📊 Taux de la masse salariale :{" "}
        <b>{salaryPct}%</b>
      </p>
    </div>
  );
};
