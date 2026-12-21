export interface Country {
  uid: string;
  name: string;
  code: string;
  isActive: boolean;
}

export interface Province {
  uid: string;
  name: string;
  code: string | null;
  isActive: boolean;
  taxRate?: number | null;
  country: {
    uid: string;
    name: string;
  };
}

export interface LocationOption {
  uid: string;
  name: string;
  subtitle?: string | null;
}

interface LocationListResponse<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
  };
}

export type CountriesResponse = LocationListResponse<Country>;
export type ProvincesResponse = LocationListResponse<Province>;
