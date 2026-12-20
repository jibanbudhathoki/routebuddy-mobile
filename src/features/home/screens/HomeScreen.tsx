import { useEffect, useMemo, useState } from "react";
import { useRouter } from "expo-router";

import { AppScreen } from "../../../shared/components/AppScreen";
import { useJoinedCommunities } from "../../communities/hooks/useJoinedCommunities";
import type { Community } from "../../communities/types/community";
import { useUnreadNotificationCount } from "../../notifications/hooks/useNotifications";
import { useListAllRequests } from "../../request/hooks/useListAllRequests";
import { useListAllTrips } from "../../trip/hooks/useListAllTrips";
import { useCities } from "../../../shared/city/hooks/useCities";
import { useStores } from "../../../shared/store/hooks/useStores";
import { HomeFilterPickerModal } from "../components/HomeFilterPickerModal";
import {
  HomeBrowseControls,
  type BrowseMode,
} from "../components/HomeBrowseControls";
import { HomeHeader } from "../components/HomeHeader";
import { HomeResultsList } from "../components/HomeResultsList";
import {
  getTodayFilterDate,
  toFilterDateBound,
} from "../utils/homeFilterOptions";

export function HomeScreen() {
  const router = useRouter();
  const unreadCount = useUnreadNotificationCount();
  const [isCommunityPickerVisible, setIsCommunityPickerVisible] =
    useState(false);
  const [selectedCommunity, setSelectedCommunity] =
    useState<Community | null>(null);
  const [mode, setMode] = useState<BrowseMode>("trips");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [originFilter, setOriginFilter] = useState("");
  const [destinationFilter, setDestinationFilter] = useState("");
  const [dateFromFilter, setDateFromFilter] = useState("");
  const [dateToFilter, setDateToFilter] = useState("");
  const [storeFilter, setStoreFilter] = useState("");
  const {
    cities,
    isLoading: areCitiesLoading,
    error: citiesError,
    refetch: refetchCities,
  } = useCities();
  const {
    stores,
    isLoading: areStoresLoading,
    error: storesError,
    refetch: refetchStores,
  } = useStores({ limit: 100 });
  const joinedCommunitiesQuery = useJoinedCommunities();
  const joinedCommunities = joinedCommunitiesQuery.data ?? [];
  useEffect(() => {
    const timeout = setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => clearTimeout(timeout);
  }, [search]);

  // Hide trips and requests whose scheduled day has passed: the listing never
  // starts earlier than today, even when no "from" date is picked.
  const today = getTodayFilterDate();
  const effectiveDateFrom =
    dateFromFilter && dateFromFilter > today ? dateFromFilter : today;
  const tripDateStart = toFilterDateBound(effectiveDateFrom);
  const tripDateEnd = toFilterDateBound(dateToFilter, true);
  const requestDateStart = toFilterDateBound(effectiveDateFrom, false, true);
  const requestDateEnd = toFilterDateBound(dateToFilter, true, true);
  const {
    data: tripPages,
    error,
    isLoading,
    isRefetching: isRefetchingTrips,
    isRefetchError: isTripRefetchError,
    refetch,
    hasNextPage: tripsHaveNextPage,
    isFetchingNextPage: isFetchingNextTripPage,
    isFetchNextPageError: isTripNextPageError,
    fetchNextPage: fetchNextTripPage,
  } = useListAllTrips({
    enabled: mode === "trips",
    communityUid: selectedCommunity?.uid,
    search: debouncedSearch,
    excludeMine: true,
    originCityUid: originFilter,
    destinationCityUid: destinationFilter,
    store: storeFilter,
    departureAtStart: tripDateStart,
    departureAtEnd: tripDateEnd,
  });
  const {
    data: requestPages,
    error: requestsError,
    isLoading: areRequestsLoading,
    isRefetching: isRefetchingRequests,
    isRefetchError: isRequestRefetchError,
    refetch: refetchRequests,
    hasNextPage: requestsHaveNextPage,
    isFetchingNextPage: isFetchingNextRequestPage,
    isFetchNextPageError: isRequestNextPageError,
    fetchNextPage: fetchNextRequestPage,
  } = useListAllRequests({
    enabled: mode === "requests",
    communityUid: selectedCommunity?.uid,
    search: debouncedSearch,
    excludeMine: true,
    originCityUid: originFilter,
    deliveryCityUid: destinationFilter,
    store: storeFilter,
    neededByStart: requestDateStart,
    neededByEnd: requestDateEnd,
  });
  const trips = tripPages?.pages.flatMap((page) => page.data) ?? [];
  const requests = requestPages?.pages.flatMap((page) => page.data) ?? [];

  const communityOptions = useMemo(
    () => [
      { value: "", label: "All communities" },
      ...joinedCommunities.map((community) => ({
        value: community.uid,
        label: community.name,
      })),
    ],
    [joinedCommunities],
  );
  const selectedCommunityName = selectedCommunity?.name ?? "All communities";

  const originOptions = useMemo(
    () =>
      [
        { value: "", label: "All origin cities" },
        ...cities.map((city) => ({ value: city.uid, label: city.name })),
      ],
    [cities],
  );
  const destinationOptions = useMemo(
    () =>
      [
        { value: "", label: "All destination cities" },
        ...cities.map((city) => ({ value: city.uid, label: city.name })),
      ],
    [cities],
  );
  const storeOptions = useMemo(
    () =>
      [
        { value: "", label: "All stores" },
        ...stores.map((store) => ({ value: store.uid, label: store.name })),
      ],
    [stores],
  );

  const clearFilters = () => {
    setSearch("");
    setOriginFilter("");
    setDestinationFilter("");
    setDateFromFilter("");
    setDateToFilter("");
    setStoreFilter("");
    setSelectedCommunity(null);
  };
  const hasActiveFilters = Boolean(
    search ||
      originFilter ||
      destinationFilter ||
      dateFromFilter ||
      dateToFilter ||
      storeFilter ||
      selectedCommunity,
  );

  const changeMode = (nextMode: BrowseMode) => {
    if (nextMode !== mode) {
      setOriginFilter("");
      setDestinationFilter("");
      setDateFromFilter("");
      setDateToFilter("");
      setStoreFilter("");
    }
    setMode(nextMode);
  };

  return (
    <AppScreen includeBottomSafeArea={false}>
      <HomeHeader
        communityName={selectedCommunityName}
        onCommunityPress={() => setIsCommunityPickerVisible(true)}
        unreadCount={unreadCount}
        onNotificationsPress={() => router.push("/notifications")}
      />
      <HomeFilterPickerModal
        visible={isCommunityPickerVisible}
        title="Choose community"
        description={
          joinedCommunitiesQuery.isLoading
            ? "Loading your joined communities..."
            : joinedCommunitiesQuery.isError
              ? "Unable to load joined communities. Try again later."
              : joinedCommunities.length === 0
                ? "Join an approved community to choose it here."
                : "Choose one of your joined communities."
        }
        options={communityOptions}
        selectedValue={selectedCommunity?.uid ?? ""}
        onSelect={(uid) => {
          if (!uid) {
            setSelectedCommunity(null);
            return;
          }
          const community = joinedCommunities.find((item) => item.uid === uid);
          if (community) setSelectedCommunity(community);
        }}
        onClose={() => setIsCommunityPickerVisible(false)}
      />
      <HomeBrowseControls
        mode={mode}
        search={search}
        originFilter={originFilter}
        destinationFilter={destinationFilter}
        dateFromFilter={dateFromFilter}
        dateToFilter={dateToFilter}
        storeFilter={storeFilter}
        hasSelectedCommunity={selectedCommunity !== null}
        originOptions={originOptions}
        destinationOptions={destinationOptions}
        storeOptions={storeOptions}
        isLoadingFilterOptions={areCitiesLoading || areStoresLoading}
        filterOptionsError={citiesError ?? storesError}
        onRetryFilterOptions={() => {
          void Promise.all([refetchCities(), refetchStores()]);
        }}
        onModeChange={changeMode}
        onSearchChange={setSearch}
        onOriginFilterChange={setOriginFilter}
        onDestinationFilterChange={setDestinationFilter}
        onDateFromFilterChange={setDateFromFilter}
        onDateToFilterChange={setDateToFilter}
        onStoreFilterChange={setStoreFilter}
      />
      <HomeResultsList
        mode={mode}
        trips={trips}
        requests={requests}
        totalCount={
          mode === "trips"
            ? tripPages?.pages[0]?.total
            : requestPages?.pages[0]?.total
        }
        isTripsLoading={isLoading}
        tripsError={
          isTripRefetchError || !tripPages ? error ?? null : null
        }
        isRequestsLoading={areRequestsLoading}
        requestsError={
          isRequestRefetchError || !requestPages
            ? requestsError ?? null
            : null
        }
        hasActiveFilters={hasActiveFilters}
        hasNextPage={
          mode === "trips"
            ? Boolean(tripsHaveNextPage)
            : Boolean(requestsHaveNextPage)
        }
        isFetchingNextPage={
          mode === "trips"
            ? isFetchingNextTripPage
            : isFetchingNextRequestPage
        }
        nextPageError={
          mode === "trips"
            ? isTripNextPageError
              ? error
              : null
            : isRequestNextPageError
              ? requestsError
              : null
        }
        refreshing={
          mode === "trips" ? isRefetchingTrips : isRefetchingRequests
        }
        onRefresh={() =>
          void (mode === "trips" ? refetch() : refetchRequests())
        }
        onRetryTrips={() => refetch()}
        onRetryRequests={() => refetchRequests()}
        onLoadMore={() =>
          void (mode === "trips"
            ? fetchNextTripPage()
            : fetchNextRequestPage())
        }
        onResetFilters={clearFilters}
      />
    </AppScreen>
  );
}
