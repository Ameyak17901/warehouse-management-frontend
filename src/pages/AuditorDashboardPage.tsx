import { useCallback, useEffect, useMemo, useState } from 'react';
import { api, ApiError } from '../api/client';
import type { AuditorDashboardResponse } from '../types';

export function AuditorDashboardPage() {
  const [data, setData] = useState<AuditorDashboardResponse | null>(null);
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'STORED' | 'UNLOADED'>('STORED');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    try {
      const res = await api.getAuditorDashboard(
        statusFilter === 'ALL' ? undefined : statusFilter
      );
      setData(res);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load auditor dashboard.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const filteredPallets = useMemo(() => {
    if (!data) return [];
    const q = search.trim().toLowerCase();
    if (!q) return data.pallets;
    return data.pallets.filter(
      (p) =>
        p.pallet_number.toLowerCase().includes(q) ||
        p.barcode.toLowerCase().includes(q) ||
        p.item_name.toLowerCase().includes(q) ||
        (p.location_code || '').toLowerCase().includes(q)
    );
  }, [data, search]);

  if (loading) {
    return <p className="text-sm text-slate-500">Loading auditor dashboard...</p>;
  }

  if (error || !data) {
    return (
      <div
        role="alert"
        className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
      >
        {error || 'Unable to load dashboard.'}
      </div>
    );
  }

  const occupancyRate = Math.round(
    (data.summary.occupied_count / data.summary.total_storage) * 100
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Auditor Dashboard</h1>
        <p className="text-sm text-slate-500">
          Current warehouse capacity, 7-day occupancy history, and pallet inspection.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium uppercase text-slate-500">Occupied Slots</p>
          <p className="mt-1 text-2xl font-bold text-red-700" data-testid="stat-occupied">
            {data.summary.occupied_count}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium uppercase text-slate-500">Free Slots</p>
          <p className="mt-1 text-2xl font-bold text-emerald-700" data-testid="stat-free">
            {data.summary.free_count}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium uppercase text-slate-500">Total Storage</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{data.summary.total_storage}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium uppercase text-slate-500">Occupancy Rate</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{occupancyRate}%</p>
        </div>
      </div>

      {/* 7-Day Occupancy Chart */}
      <section className="rounded-xl border border-slate-200 bg-white p-5" data-testid="history-chart">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              7-Day Occupancy &amp; Free Capacity
            </h2>
            <p className="text-xs text-slate-500">
              Daily snapshots represent end-of-day occupied vs. free storage slots (out of 24).
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs font-medium">
            <span className="inline-flex items-center gap-1.5 text-red-700">
              <span className="h-3 w-3 rounded bg-red-500" /> Occupied
            </span>
            <span className="inline-flex items-center gap-1.5 text-emerald-700">
              <span className="h-3 w-3 rounded bg-emerald-400" /> Free
            </span>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-7 gap-2 sm:gap-4 items-end h-52">
          {data.history.map((point) => {
            const occupiedPct = (point.occupied_count / point.total_capacity) * 100;
            const freePct = (point.free_count / point.total_capacity) * 100;
            return (
              <div key={point.date} className="flex h-full flex-col items-center justify-end gap-2">
                <div className="text-[11px] font-medium text-slate-600">
                  {point.occupied_count}/{point.free_count}
                </div>
                <div
                  className="flex w-full max-w-[44px] flex-1 flex-col overflow-hidden rounded-lg border border-slate-200 bg-slate-100"
                  title={`${point.date}: ${point.occupied_count} occupied, ${point.free_count} free`}
                >
                  <div
                    className="w-full bg-emerald-400 transition-all"
                    style={{ height: `${freePct}%` }}
                  />
                  <div
                    className="w-full bg-red-500 transition-all"
                    style={{ height: `${occupiedPct}%` }}
                  />
                </div>
                <div className="text-[11px] text-slate-500">{point.date.slice(5)}</div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Pallet Inventory Table */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Pallet Inventory</h2>
          <div className="flex flex-wrap gap-2">
            <input
              type="search"
              placeholder="Search pallet, barcode, item..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-slate-900 focus:outline-none"
            />
            <select
              aria-label="Filter pallet status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'ALL' | 'STORED' | 'UNLOADED')}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-slate-900 focus:outline-none"
            >
              <option value="STORED">Stored</option>
              <option value="UNLOADED">Unloaded</option>
              <option value="ALL">All</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="py-2 pr-4">Pallet #</th>
                <th className="py-2 pr-4">Barcode</th>
                <th className="py-2 pr-4">Item</th>
                <th className="py-2 pr-4">Qty</th>
                <th className="py-2 pr-4">Location</th>
                <th className="py-2 pr-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredPallets.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-slate-500">
                    No pallets match the current filter.
                  </td>
                </tr>
              ) : (
                filteredPallets.map((pallet) => (
                  <tr key={pallet.id}>
                    <td className="py-2.5 pr-4 font-semibold text-slate-900">
                      {pallet.pallet_number}
                    </td>
                    <td className="py-2.5 pr-4 font-mono text-slate-700">{pallet.barcode}</td>
                    <td className="py-2.5 pr-4 text-slate-800">{pallet.item_name}</td>
                    <td className="py-2.5 pr-4 text-slate-700">{pallet.quantity}</td>
                    <td className="py-2.5 pr-4 font-medium text-slate-900">
                      {pallet.location_code || '—'}
                    </td>
                    <td className="py-2.5 pr-4">
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                          pallet.status === 'STORED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {pallet.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
