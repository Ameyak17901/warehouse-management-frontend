import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  CheckCircle2,
  Package,
  PackageMinus,
  PackagePlus,
  RefreshCw,
} from 'lucide-react';
import { api, ApiError } from '../api/client';
import { LoadPalletModal } from '../components/LoadPalletModal';
import { useAuth } from '../context/AuthContext';
import type { WarehouseLocation, WarehouseSummary } from '../types';

const POLL_INTERVAL_MS = 4000;

export function WarehouseMapPage() {
  const { user } = useAuth();
  const canOperate = user?.role === 'TECHNICIAN' || user?.role === 'ADMIN';

  const [locations, setLocations] = useState<WarehouseLocation[]>([]);
  const [summary, setSummary] = useState<WarehouseSummary>({
    total_storage: 24,
    occupied_count: 0,
    free_count: 24,
  });
  const [selectedCode, setSelectedCode] = useState<string | null>(null);
  const [showLoadModal, setShowLoadModal] = useState(false);
  const [loadPresetLocation, setLoadPresetLocation] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [unloading, setUnloading] = useState(false);
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  const fetchMap = useCallback(async () => {
    try {
      const data = await api.getWarehouseMap();
      setLocations(data.locations);
      setSummary(data.summary);
    } catch (err) {
      setBanner({
        type: 'error',
        text: err instanceof ApiError ? err.message : 'Failed to load warehouse map.',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMap();
    const timer = window.setInterval(fetchMap, POLL_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [fetchMap]);

  const freeLocations = useMemo(
    () => locations.filter((loc) => !loc.is_transfer_point && !loc.is_occupied),
    [locations]
  );

  const selectedLocation = useMemo(
    () => locations.find((loc) => loc.code === selectedCode) || null,
    [locations, selectedCode]
  );

  const handleOpenLoad = (presetCode?: string) => {
    setLoadPresetLocation(presetCode);
    setShowLoadModal(true);
  };

  const handleUnload = async (locationCode: string) => {
    setBanner(null);
    setUnloading(true);
    try {
      const res = await api.unloadPallet(locationCode);
      setBanner({ type: 'success', text: res.detail });
      await fetchMap();
    } catch (err) {
      setBanner({
        type: 'error',
        text: err instanceof ApiError ? err.message : 'Failed to unload pallet.',
      });
    } finally {
      setUnloading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Warehouse Floor Map</h1>
          <p className="text-sm text-slate-500">
            5×5 grid (A1 Transfer Point + 24 Storage Locations). Auto-refreshes every 4s.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={fetchMap}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </button>

          {canOperate && (
            <button
              type="button"
              onClick={() => handleOpenLoad()}
              disabled={freeLocations.length === 0}
              data-testid="open-load-btn"
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
            >
              <PackagePlus className="h-4 w-4" />
              Load Pallet
            </button>
          )}
        </div>
      </div>

      {banner && (
        <div
          role={banner.type === 'error' ? 'alert' : 'status'}
          className={`rounded-lg border px-4 py-3 text-sm ${
            banner.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-red-200 bg-red-50 text-red-800'
          }`}
        >
          {banner.text}
        </div>
      )}

      {/* Legend & Summary */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center gap-4 text-sm">
          <span className="inline-flex items-center gap-1.5 font-medium text-emerald-800">
            <span className="h-3.5 w-3.5 rounded bg-emerald-500" aria-hidden="true" />
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            Free Storage ({summary.free_count})
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium text-red-800">
            <span className="h-3.5 w-3.5 rounded bg-red-500" aria-hidden="true" />
            <Package className="h-4 w-4 text-red-600" />
            Occupied Storage ({summary.occupied_count})
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium text-amber-800">
            <span className="h-3.5 w-3.5 rounded bg-amber-400" aria-hidden="true" />
            <ArrowLeftRight className="h-4 w-4 text-amber-600" />
            A1 Transfer Point
          </span>
        </div>

        <div className="text-sm font-medium text-slate-600">
          Capacity: {summary.occupied_count} / {summary.total_storage} occupied
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* 5x5 Grid */}
        <div className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-4">
          {loading ? (
            <div className="py-12 text-center text-sm text-slate-500">Loading floor map...</div>
          ) : (
            <div
              className="grid grid-cols-5 gap-2 sm:gap-3"
              role="grid"
              aria-label="5 by 5 Warehouse Floor Grid"
            >
              {locations.map((loc) => {
                const isSelected = selectedCode === loc.code;

                if (loc.is_transfer_point) {
                  return (
                    <button
                      key={loc.code}
                      type="button"
                      data-testid={`cell-${loc.code}`}
                      onClick={() => setSelectedCode(loc.code)}
                      aria-label={`${loc.code} Transfer Point`}
                      className={`flex min-h-[76px] sm:min-h-[92px] flex-col items-start justify-between rounded-lg border-2 p-2 text-left transition-all ${
                        isSelected
                          ? 'border-slate-900 ring-2 ring-slate-900/20'
                          : 'border-amber-400'
                      } bg-amber-50 text-amber-950 hover:bg-amber-100`}
                    >
                      <div className="flex w-full items-center justify-between">
                        <span className="text-xs sm:text-sm font-bold">{loc.code}</span>
                        <ArrowLeftRight className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-amber-700" />
                      </div>
                      <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-tight text-amber-800">
                        Transfer
                      </span>
                    </button>
                  );
                }

                const occupied = loc.is_occupied && loc.pallet;
                return (
                  <button
                    key={loc.code}
                    type="button"
                    data-testid={`cell-${loc.code}`}
                    onClick={() => setSelectedCode(loc.code)}
                    aria-label={`${loc.code} ${occupied ? `Occupied by ${loc.pallet?.pallet_number}` : 'Free'}`}
                    className={`flex min-h-[76px] sm:min-h-[92px] flex-col items-start justify-between rounded-lg border-2 p-2 text-left transition-all ${
                      isSelected ? 'ring-2 ring-slate-900/30 border-slate-900' : ''
                    } ${
                      occupied
                        ? `${isSelected ? '' : 'border-red-300'} bg-red-50 text-red-950 hover:bg-red-100`
                        : `${isSelected ? '' : 'border-emerald-300'} bg-emerald-50 text-emerald-950 hover:bg-emerald-100`
                    }`}
                  >
                    <div className="flex w-full items-center justify-between">
                      <span className="text-xs sm:text-sm font-bold">{loc.code}</span>
                      {occupied ? (
                        <Package className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-red-600" />
                      ) : (
                        <CheckCircle2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-emerald-600" />
                      )}
                    </div>
                    <div className="w-full truncate">
                      <span
                        className={`block text-[10px] sm:text-xs font-semibold ${
                          occupied ? 'text-red-800' : 'text-emerald-800'
                        }`}
                      >
                        {occupied ? 'Occupied' : 'Free'}
                      </span>
                      {occupied && (
                        <span className="block truncate text-[10px] text-red-700">
                          {loc.pallet?.pallet_number}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Location / Pallet Details Panel */}
        <div className="rounded-xl border border-slate-200 bg-white p-5" data-testid="location-details">
          <h2 className="text-lg font-semibold text-slate-900">Location Details</h2>

          {!selectedLocation ? (
            <p className="mt-3 text-sm text-slate-500">
              Select any cell on the 5×5 map to inspect its status or pallet details.
            </p>
          ) : selectedLocation.is_transfer_point ? (
            <div className="mt-4 space-y-3">
              <div className="inline-flex items-center gap-2 rounded-lg bg-amber-100 px-3 py-1.5 text-sm font-semibold text-amber-900">
                <ArrowLeftRight className="h-4 w-4" />
                {selectedLocation.code} — Transfer Point
              </div>
              <p className="text-sm text-slate-600">
                Transient entry/exit point. Pallets arrive here before shuttle transfer to a
                storage slot and leave stock immediately upon unloading.
              </p>
            </div>
          ) : selectedLocation.is_occupied && selectedLocation.pallet ? (
            <div className="mt-4 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xl font-bold text-slate-900">
                  {selectedLocation.code}
                </span>
                <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-800">
                  Occupied
                </span>
              </div>

              <dl className="divide-y divide-slate-100 text-sm">
                <div className="flex justify-between py-2">
                  <dt className="text-slate-500">Pallet Number</dt>
                  <dd className="font-semibold text-slate-900" data-testid="detail-pallet-number">
                    {selectedLocation.pallet.pallet_number}
                  </dd>
                </div>
                <div className="flex justify-between py-2">
                  <dt className="text-slate-500">Barcode</dt>
                  <dd className="font-mono text-slate-900">{selectedLocation.pallet.barcode}</dd>
                </div>
                <div className="flex justify-between py-2">
                  <dt className="text-slate-500">Item / Product</dt>
                  <dd className="font-medium text-slate-900">{selectedLocation.pallet.item_name}</dd>
                </div>
                <div className="flex justify-between py-2">
                  <dt className="text-slate-500">Quantity</dt>
                  <dd className="font-medium text-slate-900">{selectedLocation.pallet.quantity}</dd>
                </div>
                <div className="flex justify-between py-2">
                  <dt className="text-slate-500">Loaded At</dt>
                  <dd className="text-slate-700">
                    {new Date(selectedLocation.pallet.loaded_at).toLocaleString()}
                  </dd>
                </div>
              </dl>

              {canOperate && (
                <button
                  type="button"
                  disabled={unloading}
                  onClick={() => handleUnload(selectedLocation.code)}
                  data-testid="unload-btn"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
                >
                  <PackageMinus className="h-4 w-4" />
                  {unloading ? 'Unloading...' : `Unload ${selectedLocation.code}`}
                </button>
              )}
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xl font-bold text-slate-900">
                  {selectedLocation.code}
                </span>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                  Free Storage
                </span>
              </div>
              <p className="text-sm text-slate-600">
                This storage location is currently available for incoming pallets.
              </p>
              {canOperate && (
                <button
                  type="button"
                  onClick={() => handleOpenLoad(selectedLocation.code)}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800"
                >
                  <PackagePlus className="h-4 w-4" />
                  Load into {selectedLocation.code}
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {showLoadModal && (
        <LoadPalletModal
          freeLocations={freeLocations}
          initialLocation={loadPresetLocation}
          onClose={() => setShowLoadModal(false)}
          onSuccess={async (msg) => {
            setShowLoadModal(false);
            setBanner({ type: 'success', text: msg });
            await fetchMap();
          }}
        />
      )}
    </div>
  );
}
