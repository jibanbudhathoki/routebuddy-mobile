import { apiEndpoints } from "../../api/apiEndpoints";
import { apiRequest } from "../../api/apiClient";
import {
  provinceResponseSchema,
  provincesResponseSchema,
} from "../validations/location";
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
    if (!Array.isArray(response?.data)) {
      throw new Error("The countries response did not include a valid list.");
    }
    return response.data;
  },

  async getProvinces(countryUid: string): Promise<Province[]> {
    const params = new URLSearchParams({
      countryUid,
      page: "1",
      limit: "100",
    });
    const response = await apiRequest<unknown>(
      `${apiEndpoints.provinces}?${params.toString()}`,
      { method: "GET" },
    );
    return provincesResponseSchema.parse(response).data;
  },

  async getProvince(uid: string): Promise<Province> {
    const response = await apiRequest<unknown>(
      `${apiEndpoints.provinces}/${encodeURIComponent(uid)}`,
      { method: "GET" },
    );
    const parsedResponse = provinceResponseSchema.parse(response);
    if (parsedResponse.success === false) {
      throw new Error(parsedResponse.message || "Failed to load province.");
    }
    return parsedResponse.data;
  },
};
