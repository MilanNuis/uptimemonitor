import React from "react";

export type Status = "up" | "unstable" | "down";

interface DayStatus {
  date: string;
  status: Status;
}

interface ServiceStatusProps {
  name: string;
  history: DayStatus[];
}

const statusColors: Record<Status, string> = {
  up: "bg-green-500",
  unstable: "bg-orange-500",
  down: "bg-red-500",
};

export const ServiceStatus = ({ name, history }: ServiceStatusProps) => {
  const currentStatus = history[history.length - 1]?.status || "up";

  return (
    <div className="flex flex-col gap-2 p-4 border rounded-lg bg-[#21252C] text-white border-none shadow-none">
      <div className="flex justify-between items-center mb-2">
        <h3 className="font-semibold text-lg">{name}</h3>
        <div className="flex items-center gap-2">
          <span
            className={`w-3 h-3 rounded-full animate-pulse ${statusColors[currentStatus]}`}
          ></span>
          <span className="text-sm font-medium capitalize">
            {currentStatus}
          </span>
        </div>
      </div>

      <div className="flex gap-1 h-8 items-end">
        {history.map((day, i) => (
          <div
            key={i}
            title={`${day.date}: ${day.status}`}
            className={`flex-1 h-full rounded-xs cursor-help transition-opacity hover:opacity-80 ${statusColors[day.status]}`}
          />
        ))}
      </div>

      <div className="flex justify-between text-xs text-muted-foreground mt-1">
        <span>30 dagen geleden</span>
        <span>
          Uptime{" "}
          {(
            (history.filter((day) => day.status === "up").length /
              history.length) *
            100
          ).toFixed(0)}
          %
        </span>
      </div>
    </div>
  );
};
