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
  getFilterDateKey,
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
  const [locationFilter, setLocationFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [storeFilter, setStoreFilter] = useState("");
  const {
    data: trips,
    error,
    isLoading,
    refetch,
  } = useListAllTrips(mode === "trips");
  const {
    data: requests,
    error: requestsError,
    isLoading: areRequestsLoading,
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

  const locationOptions = useMemo(
    () =>
      createTextFilterOptions(
        mode === "trips"
          ? visibleTrips.flatMap((trip) => [
              trip.origin,
              trip.destination,
            ])
          : visibleRequests.flatMap((request) => [
              request.origin,
              request.destination,
              request.deliveryCity,
            ]),
        "All locations",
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
    const query = search.trim().toLowerCase();

    return visibleTrips.filter((trip) => {
      const selectedLocation = normalizeFilterValue(locationFilter);
      const selectedStore = normalizeFilterValue(storeFilter);
      const matchesLocation =
        !selectedLocation ||
        normalizeFilterValue(trip.origin) === selectedLocation ||
        normalizeFilterValue(trip.destination) === selectedLocation;
      const matchesDate =
        !dateFilter || getFilterDateKey(trip.departureAt) === dateFilter;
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
        matchesLocation &&
        matchesDate &&
        matchesStore &&
        (!query || searchableText.includes(query))
      );
    });
  }, [dateFilter, locationFilter, search, storeFilter, visibleTrips]);

  const filteredRequests = useMemo(() => {
    const query = search.trim().toLowerCase();

    return visibleRequests.filter((request) => {
      const selectedLocation = normalizeFilterValue(locationFilter);
      const selectedStore = normalizeFilterValue(storeFilter);
      const matchesLocation =
        !selectedLocation ||
        normalizeFilterValue(request.origin) === selectedLocation ||
        normalizeFilterValue(request.destination) === selectedLocation ||
        normalizeFilterValue(request.deliveryCity) === selectedLocation;
      const matchesDate =
        !dateFilter ||
        getFilterDateKey(request.neededBy, true) === dateFilter;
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
        matchesLocation &&
        matchesDate &&
        matchesStore &&
        (!query || searchableText.includes(query))
      );
    });
  }, [dateFilter, locationFilter, search, storeFilter, visibleRequests]);

  const clearFilters = () => {
    setSearch("");
    setLocationFilter("");
    setDateFilter("");
    setStoreFilter("");
  };

  const changeMode = (nextMode: BrowseMode) => {
    if (nextMode !== mode) {
      setLocationFilter("");
      setDateFilter("");
      setStoreFilter("");
    }
    setMode(nextMode);
  };

  return (
    <AppScreen>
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
        locationFilter={locationFilter}
        dateFilter={dateFilter}
        storeFilter={storeFilter}
        locationOptions={locationOptions}
        storeOptions={storeOptions}
        onModeChange={changeMode}
        onSearchChange={setSearch}
        onLocationFilterChange={setLocationFilter}
        onDateFilterChange={setDateFilter}
        onStoreFilterChange={setStoreFilter}
      />
      <HomeResultsList
        mode={mode}
        trips={visibleTrips}
        requests={visibleRequests}
        filteredTrips={filteredTrips}
        filteredRequests={filteredRequests}
        isTripsLoading={isLoading}
        tripsError={error ?? null}
        isRequestsLoading={areRequestsLoading}
        requestsError={requestsError ?? null}
        onRetryTrips={() => refetch()}
        onRetryRequests={() => refetchRequests()}
        onResetFilters={clearFilters}
      />
    </AppScreen>
  );
}
