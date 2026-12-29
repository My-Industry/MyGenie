"use client";
import { useEffect, useState } from "react";
import { dayKey, LIMIT, readUsage } from "./usage";

const duration = (seconds: number) =>
  seconds < 3600 ? `${Math.round(seconds / 60)} min` : `${Math.floor(seconds / 3600)} h ${Math.round((seconds % 3600) / 60)} min`;

export function TimeManagement() {
  const [usage, setUsage] = useState<Record<string, number>>({});
  const [limit, setLimit] = useState("0");

  // localStorage exists only in the browser, so it is read after the first render.
  useEffect(() => {
    setUsage(readUsage());
    setLimit(localStorage.getItem(LIMIT) ?? "0");
  }, []);

  const today = dayKey();
  return (
    <div className="space-y-4">
      <div className="card p-5 text-center">
        <p className="text-3xl font-bold">{duration(usage[today] ?? 0)}</p>
        <p className="text-slate-500">on MyGenie today, in this browser</p>
      </div>
      <label className="block">
        <span className="label">Remind me to take a break after</span>
        <select
          className="input"
          value={limit}
          onChange={(e) => {
            setLimit(e.target.value);
            localStorage.setItem(LIMIT, e.target.value);
          }}
        >
          <option value="0">Off</option>
          {[15, 30, 60, 120].map((m) => <option key={m} value={m}>{m} minutes</option>)}
        </select>
      </label>
      <ul className="card divide-y divide-slate-200">
        {Object.entries(usage).sort().reverse().map(([day, seconds]) => (
          <li key={day} className="flex justify-between px-4 py-3">
            <span>{day === today ? "Today" : day}</span>
            <span className="text-slate-500">{duration(seconds)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
