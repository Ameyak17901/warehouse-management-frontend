export type UserRole = 'ADMIN' | 'AUDITOR' | 'TECHNICIAN';

export interface User {
  id: number;
  username: string;
  role: UserRole;
  is_active: boolean;
}

export interface Pallet {
  id: number;
  pallet_number: string;
  barcode: string;
  item_name: string;
  quantity: number;
  location_code: string | null;
  status: 'STORED' | 'UNLOADED';
  loaded_at: string;
  unloaded_at: string | null;
}

export interface WarehouseLocation {
  code: string;
  column: string;
  row: number;
  is_transfer_point: boolean;
  is_occupied: boolean;
  pallet: Pallet | null;
}

export interface WarehouseSummary {
  total_storage: number;
  occupied_count: number;
  free_count: number;
}

export interface WarehouseMapResponse {
  locations: WarehouseLocation[];
  summary: WarehouseSummary;
}

export interface LoadPalletPayload {
  pallet_number: string;
  barcode: string;
  item_name: string;
  quantity: number;
  destination_location: string;
}

export interface ShuttleStatus {
  identifier: string;
  status: string;
  battery_percentage: number;
  updated_at: string;
}

export interface DailyOccupancyPoint {
  date: string;
  occupied_count: number;
  free_count: number;
  total_capacity: number;
}

export interface AuditorDashboardResponse {
  summary: WarehouseSummary;
  history: DailyOccupancyPoint[];
  pallets: Pallet[];
}
