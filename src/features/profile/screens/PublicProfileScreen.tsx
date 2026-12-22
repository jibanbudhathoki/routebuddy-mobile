import { useLocalSearchParams, useRouter } from "expo-router";
import { SharedDetailLayout } from "../../../shared/components/SharedDetailLayout";
import { PublicProfileContent } from "../components/PublicProfileContent";
import { usePublicProfile } from "../hooks/usePublicProfile";
import { profileTargetSchema, type ProfileTarget } from "../validations/publicProfile";

export function PublicProfileScreen() {
  const router = useRouter();
  const target = profileTargetSchema.safeParse(useLocalSearchParams());
  const onBack = () => router.canGoBack() ? router.back() : router.replace("/");
  if (!target.success) {
    return (
      <SharedDetailLayout
        title="Public profile"
        isLoading={false}
        onBack={onBack}
        errorTitle="Invalid profile link"
        errorMessage="The user or profile role is missing or invalid."
      />
    );
  }
  return <ProfileDetails target={target.data} onBack={onBack} />;
}

function ProfileDetails({ target, onBack }: { target: ProfileTarget; onBack: () => void }) {
  const query = usePublicProfile(target);
  const refresh = () => void query.refetch();
  return (
    <SharedDetailLayout
      title={target.role === "driver" ? "Driver profile" : "Requester profile"}
      isLoading={query.isLoading}
      errorTitle="Could not load profile"
      errorMessage={query.error?.message}
      onBack={onBack}
      onRetry={refresh}
      refreshing={query.isRefetching}
      onRefresh={refresh}
    >
      {query.data && <PublicProfileContent profile={query.data} />}
    </SharedDetailLayout>
  );
}
