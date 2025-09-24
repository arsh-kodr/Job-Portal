import React from "react";
import { Badge } from "@/components/ui/badge";

const MatchScore = ({ percentage }) => {
  const getColor = () => {
    if (percentage >= 70) return "green";
    if (percentage >= 40) return "yellow";
    return "red";
  };

  const color = getColor();

  return (
    <div className="bg-slate-100 p-3 rounded-lg">
      <p className="text-sm font-medium text-slate-700 mb-2">Your Match</p>

      {/* Progress Bar */}
      <div className="w-full bg-slate-200 rounded-full h-2.5 mb-2">
        <div
          className={`h-2.5 rounded-full ${
            color === "green"
              ? "bg-green-500"
              : color === "yellow"
              ? "bg-yellow-500"
              : "bg-red-500"
          }`}
          style={{ width: `${percentage}%` }}
        ></div>
      </div>

      {/* Badge */}
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-slate-900">
          {percentage}%
        </span>
        <Badge
          variant="outline"
          className={`${
            color === "green"
              ? "border-green-500 text-green-600"
              : color === "yellow"
              ? "border-yellow-500 text-yellow-600"
              : "border-red-500 text-red-600"
          }`}
        >
          {color === "green"
            ? "Strong Match"
            : color === "yellow"
            ? "Medium Match"
            : "Low Match"}
        </Badge>
      </div>
    </div>
  );
};

export default MatchScore;
