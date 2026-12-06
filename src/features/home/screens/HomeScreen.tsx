import { useMemo, useState } from "react";
import { useRouter } from "expo-router";

import { AppScreen } from "../../../shared/components/AppScreen";
import { useJoinedCommunities } from "../../communities/hooks/useJoinedCommunities";
import { useUnreadNotificationCount } from "../../notifications/hooks/useNotifications";
import { useListAllRequests } from "../../request/hooks/useListAllRequests";
import { useListAllTrips } from "../../trip/hooks/useListAllTrips";
import { HomeFilterPickerModal } from "../components/HomeFilterPickerModal";
import {
  HomeBrowseControls,
  type BrowseMode,
} from "../components/HomeBrowseControls";
import { HomeHeader } from "../components/HomeHeader";
import { HomeResultsList } from "../components/HomeResultsList";
import {
  createTextFilterOptions,
  matchesFilterDateRange,
  normalizeFilterValue,
} from "../utils/homeFilterOptions";

export function HomeScreen() {
  const router = useRouter();
  const unreadCount = useUnreadNotificationCount();
  const joinedCommunitiesQuery = useJoinedCommunities();
  const joinedCommunities = joinedCommunitiesQuery.data ?? [];
  const [selectedCommunityUid, setSelectedCommunityUid] = useState("");
  const [isCommunityPickerVisible, setIsCommunityPickerVisible] =
    useState(false);
  const [mode, setMode] = useState<BrowseMode>("trips");
  const [search, setSearch] = useState("");
  const [originFilter, setOriginFilter] = useState("");
  const [destinationFilter, setDestinationFilter] = useState("");
  const [dateFromFilter, setDateFromFilter] = useState("");
  const [dateToFilter, setDateToFilter] = useState("");
  const [storeFilter, setStoreFilter] = useState("");
  const {
    data: trips,
    error,
    isLoading,
    isRefetching: isRefetchingTrips,
    refetch,
  } = useListAllTrips(mode === "trips");
  const {
    data: requests,
    error: requestsError,
    isLoading: areRequestsLoading,
    isRefetching: isRefetchingRequests,
    refetch: refetchRequests,
  } = useListAllRequests(mode === "requests");
  const visibleTrips = useMemo(
    () => (trips ?? []).filter((trip) => !trip.isMine),
    [trips],
  );
  const visibleRequests = useMemo(
    () => (requests ?? []).filter((request) => !request.isMine),
    [requests],
  );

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
  const selectedCommunityName =
    communityOptions.find((option) => option.value === selectedCommunityUid)
      ?.label ?? "All communities";

  const originOptions = useMemo(
    () =>
      createTextFilterOptions(
        mode === "trips"
          ? visibleTrips.map((trip) => trip.origin)
          : visibleRequests.map((request) => request.origin),
        "All origin cities",
      ),
    [mode, visibleRequests, visibleTrips],
  );
  const destinationOptions = useMemo(
    () =>
      createTextFilterOptions(
        mode === "trips"
          ? visibleTrips.map((trip) => trip.destination)
          : visibleRequests.map((request) => request.destination),
        "All destination cities",
      ),
    [mode, visibleRequests, visibleTrips],
  );
  const storeOptions = useMemo(
    () =>
      createTextFilterOptions(
        mode === "trips"
          ? visibleTrips.flatMap((trip) => trip.stores)
          : visibleRequests.flatMap((request) => request.stores),
        "All stores",
      ),
    [mode, visibleRequests, visibleTrips],
  );

  const filteredTrips = useMemo(() => {
    if (mode !== "trips") return [];

    const query = search.trim().toLowerCase();
    const selectedOrigin = normalizeFilterValue(originFilter);
    const selectedDestination = normalizeFilterValue(destinationFilter);
    const selectedStore = normalizeFilterValue(storeFilter);

    return visibleTrips.filter((trip) => {
      const matchesOrigin =
        !selectedOrigin ||
        normalizeFilterValue(trip.origin) === selectedOrigin;
      const matchesDestination =
        !selectedDestination ||
        normalizeFilterValue(trip.destination) === selectedDestination;
      const matchesDate = matchesFilterDateRange(
        trip.departureAt,
        dateFromFilter,
        dateToFilter,
      );
      const matchesStore =
        !selectedStore ||
        trip.stores.some(
          (store) => normalizeFilterValue(store) === selectedStore,
        );
      const searchableText = [
        trip.driver.name,
        trip.origin,
        trip.destination,
        trip.departureAt,
        trip.deliveryLatestBy,
        ...trip.stores,
      ]
        .join(" ")
        .toLowerCase();

      return (
        matchesOrigin &&
        matchesDestination &&
        matchesDate &&
        matchesStore &&
        (!query || searchableText.includes(query))
      );
    });
  }, [
    dateFromFilter,
    dateToFilter,
    destinationFilter,
    mode,
    originFilter,
    search,
    storeFilter,
    visibleTrips,
  ]);

  const filteredRequests = useMemo(() => {
    if (mode !== "requests") return [];

    const query = search.trim().toLowerCase();
    const selectedOrigin = normalizeFilterValue(originFilter);
    const selectedDestination = normalizeFilterValue(destinationFilter);
    const selectedStore = normalizeFilterValue(storeFilter);

    return visibleRequests.filter((request) => {
      const matchesOrigin =
        !selectedOrigin ||
        normalizeFilterValue(request.origin) === selectedOrigin;
      const matchesDestination =
        !selectedDestination ||
        normalizeFilterValue(request.destination) === selectedDestination;
      const matchesDate = matchesFilterDateRange(
        request.neededBy,
        dateFromFilter,
        dateToFilter,
        true,
      );
      const matchesStore =
        !selectedStore ||
        request.stores.some(
          (store) => normalizeFilterValue(store) === selectedStore,
        );
      const searchableText = [
        request.requester?.name,
        request.origin,
        request.destination,
        request.deliveryCity,
        request.neededBy,
        request.latestDeliveryBy,
        ...request.stores,
      ]
        .join(" ")
        .toLowerCase();

      return (
        matchesOrigin &&
        matchesDestination &&
        matchesDate &&
        matchesStore &&
        (!query || searchableText.includes(query))
      );
    });
  }, [
    dateFromFilter,
    dateToFilter,
    destinationFilter,
    mode,
    originFilter,
    search,
    storeFilter,
    visibleRequests,
  ]);

  const clearFilters = () => {
    setSearch("");
    setOriginFilter("");
    setDestinationFilter("");
    setDateFromFilter("");
    setDateToFilter("");
    setStoreFilter("");
  };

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
        selectedValue={selectedCommunityUid}
        onSelect={setSelectedCommunityUid}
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
        originOptions={originOptions}
        destinationOptions={destinationOptions}
        storeOptions={storeOptions}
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
        requests={visibleRequests}
        filteredTrips={filteredTrips}
        filteredRequests={filteredRequests}
        isTripsLoading={isLoading}
        tripsError={error ?? null}
        isRequestsLoading={areRequestsLoading}
        requestsError={requestsError ?? null}
        refreshing={
          mode === "trips" ? isRefetchingTrips : isRefetchingRequests
        }
        onRefresh={() =>
          void (mode === "trips" ? refetch() : refetchRequests())
        }
        onRetryTrips={() => refetch()}
        onRetryRequests={() => refetchRequests()}
        onResetFilters={clearFilters}
      />
    </AppScreen>
  );
}
