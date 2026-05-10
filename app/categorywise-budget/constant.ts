

export const  percentage = (budget: number, realisation: number) => {
  if (!budget) return 0;
  return ((realisation / budget) * 100).toFixed(1);
};



