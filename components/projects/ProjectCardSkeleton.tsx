"use client";

import React from "react";

const skeletonClass = "bg-gray-200 animate-pulse rounded";

const ProjectCardSkeleton: React.FC = () => (
  <div className="w-full flex flex-row items-center justify-between bg-white border border-gray-200 rounded-lg shadow-sm p-4 mb-4 min-h-[75px]">
    <div className="flex flex-col w-2/6">
      <div className={`${skeletonClass} h-4 w-3/4 mb-2`}></div>
      <div className={`${skeletonClass} h-3 w-1/2`}></div>
    </div>
    <div className="w-1/6 flex flex-col items-center">
      <div className={`${skeletonClass} h-4 w-3/5 mb-1`}></div>
      <div className={`${skeletonClass} h-3 w-2/4`}></div>
    </div>
    <div className="w-1/6 flex flex-col items-center">
      <div className={`${skeletonClass} h-4 w-3/5 mb-1`}></div>
      <div className={`${skeletonClass} h-3 w-2/4`}></div>
    </div>
    <div className="w-1/6 flex flex-col items-center">
      <div className={`${skeletonClass} h-4 w-3/5 mb-1`}></div>
    </div>
    <div className="w-1/6 flex flex-col items-center">
      <div className={`${skeletonClass} h-4 w-2/4 mb-1`}></div>
    </div>
    <div className="w-1/6 flex flex-col items-center">
      <div className={`${skeletonClass} h-4 w-3/5 mb-1`}></div>
    </div>
  </div>
);

export default ProjectCardSkeleton;
