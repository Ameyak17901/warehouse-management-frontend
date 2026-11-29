import { useEffect, useState } from 'react';
import { BatteryCharging, Bot } from 'lucide-react';
import { api, ApiError } from '../api/client';
import type { ShuttleStatus } from '../types';

export function ShuttleStatusPage() {
  const [shuttle, setShuttle] = useState<ShuttleStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .getShuttleStatus()
      .then(setShuttle)
      .catch((err) =>
        setError(err instanceof ApiError ? err.message : 'Failed to load shuttle status.')
      )
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Shuttle Status</h1>
        <p className="text-sm text-slate-500">
          Read-only operational telemetry for the warehouse transfer shuttle.
        </p>
      </div>

      {loading && <p className="text-sm text-slate-500">Loading shuttle telemetry...</p>}

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {shuttle && (
        <div
          className="max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-5"
          data-testid="shuttle-card"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900 text-white">
                <Bot className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900" data-testid="shuttle-id">
                  {shuttle.identifier}
                </h2>
                <p className="text-xs text-slate-500">
                  Last updated: {new Date(shuttle.updated_at).toLocaleString()}
                </p>
              </div>
            </div>

            <span
              className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800"
              data-testid="shuttle-status"
            >
              {shuttle.status}
            </span>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                <BatteryCharging className="h-4 w-4 text-emerald-600" />
                Battery Level
              </span>
              <span className="font-bold text-slate-900" data-testid="shuttle-battery">
                {shuttle.battery_percentage}%
              </span>
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all"
                style={{ width: `${shuttle.battery_percentage}%` }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
