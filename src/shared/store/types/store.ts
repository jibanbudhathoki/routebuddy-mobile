import type { AddressLocation } from '../../address/types/address';

export interface City {
  uid: string;
  name: string;
}

export interface Province {
  uid: string;
  name: string;
}

export interface Store {
  uid: string;
  slug: string;
  name: string;
  type: string;
  image: string | null;
  isActive: boolean;
  cities?: City[];
  provinces?: Province[];
}

export interface StoreLocation {
  cities?: City[];
  provinces?: Province[];
  country: AddressLocation['country'];
}

export interface StoreResponse {
  success: boolean;
  message: string;
  data: Store[];
  total: number;
  page?: number;
  limit?: number;
}

export interface GetStoresParams {
  sortOrder?: "asc" | "desc";
  sortBy?: string;
  type?: string;
  provinceUid?: string;
  cityUid?: string;
  search?: string;
  page?: number;
  limit?: number;
}
