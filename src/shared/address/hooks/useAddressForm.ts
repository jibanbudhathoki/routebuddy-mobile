import { useEffect, useMemo, useState } from "react";

import { useCities } from "../../city/hooks/useCities";
import { useCountries } from "../../location/hooks/useCountries";
import type { LocationOption } from "../../location/types/location";
import { locationService } from "../../location/services/location.service";
import type { AddressFormData } from "../types/addressForm";
import { useToast } from "../../components/ToastProvider";

const EMPTY_ADDRESS: AddressFormData = {
  label: "",
  fullName: "",
  address: "",
  aptSuiteUnit: "",
  cityName: "",
  cityUid: "",
  provinceUid: "",
  provinceName: "",
  countryUid: "",
  countryName: "",
  postalCode: "",
  notes: "",
  phone: "",
  isDefault: false,
};

export function useAddressForm(initialData?: AddressFormData) {
  const [formData, setFormData] = useState<AddressFormData>(
    () => initialData ?? EMPTY_ADDRESS,
  );
  const [selectionType, setSelectionType] = useState<
    "country" | "province" | "city" | null
  >(null);
  const [provinces, setProvinces] = useState<LocationOption[]>([]);
  const [isLoadingProvinces, setIsLoadingProvinces] = useState(false);
  const { showToast } = useToast();
  const countriesQuery = useCountries();
  const countries = useMemo<LocationOption[]>(
    () =>
      countriesQuery.countries.map(({ uid, name, code }) => ({
        uid,
        name,
        subtitle: code,
      })),
    [countriesQuery.countries],
  );
  const citiesQuery = useCities(
    { provinceUid: formData.provinceUid, page: 1, limit: 100 },
    { enabled: Boolean(formData.provinceUid) },
  );
  const cities = useMemo<LocationOption[]>(
    () => citiesQuery.cities.map(({ uid, name }) => ({ uid, name })),
    [citiesQuery.cities],
  );

  useEffect(() => {
    if (countriesQuery.error) showToast(countriesQuery.error);
  }, [countriesQuery.error, showToast]);

  // Addresses are Canada-only: the country picker is hidden, so preselect
  // Canada once the country list loads.
  useEffect(() => {
    if (formData.countryUid || countriesQuery.isLoading) return;
    const canada = countriesQuery.countries.find(
      ({ code, name }) =>
        ["CA", "CAN"].includes(code?.trim().toUpperCase()) ||
        name.trim().toLowerCase() === "canada",
    );
    if (!canada) {
      if (countriesQuery.countries.length > 0) {
        showToast("Canada is not available as a delivery country.");
      }
      return;
    }
    setFormData((previous) => ({
      ...previous,
      countryUid: canada.uid,
      countryName: canada.name,
    }));
  }, [
    countriesQuery.countries,
    countriesQuery.isLoading,
    formData.countryUid,
    showToast,
  ]);

  useEffect(() => {
    if (!initialData) return;
    const selectedCountry = countries.find(
      (option) => option.uid === formData.countryUid,
    );
    if (!selectedCountry) return;
    setFormData((previous) =>
      previous.countryName === selectedCountry.name
        ? previous
        : { ...previous, countryName: selectedCountry.name },
    );
  }, [countries, formData.countryUid, initialData]);

  useEffect(() => {
    if (!formData.countryUid) {
      setProvinces([]);
      return;
    }

    let isActive = true;
    setIsLoadingProvinces(true);
    locationService
      .getProvinces(formData.countryUid)
      .then((items) => {
        if (isActive) {
          const options = items.map(({ uid, name, code }) => ({
            uid,
            name,
            subtitle: code,
          }));
          setProvinces(options);
          const selectedProvince = options.find(
            (option) => option.uid === formData.provinceUid,
          );
          if (initialData && selectedProvince) {
            setFormData((previous) => ({
              ...previous,
              provinceName: selectedProvince.name,
            }));
          }
        }
      })
      .catch((error: unknown) => {
        if (isActive) {
          showToast(
            error instanceof Error
              ? error.message
              : "Unable to load provinces.",
          );
        }
      })
      .finally(() => {
        if (isActive) setIsLoadingProvinces(false);
      });

    return () => {
      isActive = false;
    };
  }, [formData.countryUid, showToast]);

  useEffect(() => {
    if (citiesQuery.error) showToast(citiesQuery.error);
  }, [citiesQuery.error, showToast]);

  useEffect(() => {
    if (!initialData) return;
    const selectedCity = cities.find(
      (option) => option.uid === formData.cityUid,
    );
    if (!selectedCity) return;
    setFormData((previous) =>
      previous.cityName === selectedCity.name
        ? previous
        : { ...previous, cityName: selectedCity.name },
    );
  }, [cities, formData.cityUid, initialData]);

  const updateField = (
    field: keyof AddressFormData,
    value: string | boolean,
  ) => {
    setFormData((previous) => ({ ...previous, [field]: value }));
  };

  const selectLocation = (option: LocationOption) => {
    if (selectionType === "country") {
      setFormData((previous) => ({
        ...previous,
        countryUid: option.uid,
        countryName: option.name,
        provinceUid: "",
        provinceName: "",
        cityUid: "",
        cityName: "",
      }));
    } else if (selectionType === "province") {
      setFormData((previous) => ({
        ...previous,
        provinceUid: option.uid,
        provinceName: option.name,
        cityUid: "",
        cityName: "",
      }));
    } else if (selectionType === "city") {
      setFormData((previous) => ({
        ...previous,
        cityUid: option.uid,
        cityName: option.name,
      }));
    }
    setSelectionType(null);
  };

  return {
    formData,
    updateField,
    cities,
    countries,
    provinces,
    selectionType,
    setSelectionType,
    isLoadingCountries: countriesQuery.isLoading,
    isLoadingProvinces,
    isLoadingCities: citiesQuery.isLoading,
    isLoadingOptions:
      selectionType === "country"
        ? countriesQuery.isLoading
        : selectionType === "province"
          ? isLoadingProvinces
          : citiesQuery.isLoading,
    selectLocation,
  };
}
