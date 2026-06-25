export type CourierName =
  | "Pathao"
  | "Steadfast"
  | "RedX"
  | "Paperfly"
  | "Sundarban"
  | "eCourier";

export type ProviderStatus = "ok" | "unconfigured" | "error";

export interface ProviderResult {
  name: CourierName;
  status: ProviderStatus;
  total: number;
  success: number;
  cancelled: number;
  message?: string;
}

export interface FraudCheckResult {
  phone: string;
  couriers: ProviderResult[];
  total: number;
  success: number;
  cancelled: number;
  rate: number;
  mode: "live" | "demo";
}
