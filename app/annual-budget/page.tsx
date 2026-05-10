import AnnualBudget from "@/components/dashboard/AnnualBudget";
import React from "react";

const page = () => {
  return (
<div className="ml-48 min-h-screen relative overflow-hidden">
  {/* Same Grey Background */}
  <div className="fixed inset-0 ml-48 bg-gradient-to-br from-gray-100 via-gray-200 to-gray-300 -z-10" />

  {/* Same Soft Grey Blur Effects */}
  <div className="fixed top-20 left-48 w-72 h-72 bg-gray-400/20 rounded-full blur-3xl -z-10" />
  <div className="fixed bottom-20 right-20 w-96 h-96 bg-gray-500/20 rounded-full blur-3xl -z-10" />
  <div className="fixed top-1/2 left-1/2 w-64 h-64 bg-gray-300/20 rounded-full blur-3xl -z-10" />

  <AnnualBudget />
</div>
  );
};

export default page;
