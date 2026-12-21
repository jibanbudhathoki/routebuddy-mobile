import { apiEndpoints } from "../../../constant/url";
import { apiRequest } from "../../api/apiClient";
import type {
  CountriesResponse,
  Country,
  Province,
} from "../types/location";

export const locationService = {
  async getCountries(): Promise<Country[]> {
    const response = await apiRequest<CountriesResponse>(
      `${apiEndpoints.countries}?page=1&limit=100`,
      { method: "GET" },
    );
    return response.data;
  },

  async getProvinces(countryUid: string): Promise<Province[]> {
    const params = new URLSearchParams({
      countryUid,
      page: "1",
      limit: "100",
    });
    const response = await apiRequest<{ data: Province[] }>(
      `${apiEndpoints.provinces}?${params.toString()}`,
      { method: "GET" },
    );
    return response.data;
  },

  async getProvince(uid: string): Promise<Province> {
    const response = await apiRequest<{
      success?: boolean;
      message?: string;
      data: Province;
    }>(
      `${apiEndpoints.provinces}/${encodeURIComponent(uid)}`,
      { method: "GET" },
    );
    return response.data;
  },
};
