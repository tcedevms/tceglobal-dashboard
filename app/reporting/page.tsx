import ReportsDashboard from "@/components/ReportsDashboard/ReportsDashboard";
import React from "react";

const page = () => {
  return (
    <div className="ml-48 min-h-screen relative">
      <div className="fixed inset-0 ml-48 bg-gradient-to-br from-blue-50 via-indigo-50/50 to-purple-50/30 -z-10" />
      <div className="fixed top-20 left-48 w-72 h-72 bg-blue-400/20 rounded-full blur-3xl -z-10" />
      <div className="fixed bottom-20 right-20 w-96 h-96 bg-purple-400/20 rounded-full blur-3xl -z-10" />
      <div className="fixed top-1/2 left-1/2 w-64 h-64 bg-indigo-400/15 rounded-full blur-3xl -z-10" />
      <ReportsDashboard />
    </div>
  );
};

export default page;
