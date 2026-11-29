import { useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { api, ApiError } from '../api/client';
import type { WarehouseLocation } from '../types';

interface LoadPalletModalProps {
  freeLocations: WarehouseLocation[];
  initialLocation?: string;
  onClose: () => void;
  onSuccess: (message: string) => void;
}

export function LoadPalletModal({
  freeLocations,
  initialLocation,
  onClose,
  onSuccess,
}: LoadPalletModalProps) {
  const [palletNumber, setPalletNumber] = useState('');
  const [barcode, setBarcode] = useState('');
  const [itemName, setItemName] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [destination, setDestination] = useState(
    initialLocation || freeLocations[0]?.code || ''
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsedQty = Number(quantity);
    if (!palletNumber.trim() || !barcode.trim() || !itemName.trim()) {
      setError('All fields are required.');
      return;
    }
    if (!Number.isInteger(parsedQty) || parsedQty < 1) {
      setError('Quantity must be a positive whole number.');
      return;
    }
    if (!destination) {
      setError('No free storage locations available.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.loadPallet({
        pallet_number: palletNumber.trim(),
        barcode: barcode.trim(),
        item_name: itemName.trim(),
        quantity: parsedQty,
        destination_location: destination,
      });
      onSuccess(res.detail);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load pallet.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="load-pallet-title"
    >
      <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <h2 id="load-pallet-title" className="text-lg font-semibold text-slate-900">
            Load Pallet (via A1 Transfer)
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
            aria-label="Close dialog"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          <div>
            <label htmlFor="load-pallet-number" className="block text-sm font-medium text-slate-700">
              Pallet Number
            </label>
            <input
              id="load-pallet-number"
              type="text"
              required
              value={palletNumber}
              onChange={(e) => setPalletNumber(e.target.value)}
              placeholder="e.g. PLT-2001"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="load-barcode" className="block text-sm font-medium text-slate-700">
              Barcode
            </label>
            <input
              id="load-barcode"
              type="text"
              required
              value={barcode}
              onChange={(e) => setBarcode(e.target.value)}
              placeholder="e.g. 890100200101"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="load-item-name" className="block text-sm font-medium text-slate-700">
              Item / Product Name
            </label>
            <input
              id="load-item-name"
              type="text"
              required
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
              placeholder="e.g. Precision Bearings"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="load-quantity" className="block text-sm font-medium text-slate-700">
                Quantity
              </label>
              <input
                id="load-quantity"
                type="number"
                min={1}
                required
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="load-destination" className="block text-sm font-medium text-slate-700">
                Destination
              </label>
              <select
                id="load-destination"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
              >
                {freeLocations.map((loc) => (
                  <option key={loc.code} value={loc.code}>
                    {loc.code} (Free)
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || freeLocations.length === 0}
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
            >
              {submitting ? 'Loading...' : 'Submit Load'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
