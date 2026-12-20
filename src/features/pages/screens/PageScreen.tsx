import { useLocalSearchParams, useRouter } from "expo-router";

import { SharedDetailLayout } from "../../../shared/components/SharedDetailLayout";
import { PageContent } from "../components/PageContent";
import { usePage } from "../hooks/usePages";

export function PageScreen() {
  const router = useRouter();
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { data: page, isLoading, isRefetching, refetch, isError } = usePage(slug);
  const refresh = () => void refetch();

  return (
    <SharedDetailLayout
      title={page?.title ?? ""}
      isLoading={isLoading}
      errorTitle="Could not load this page"
      errorMessage={isError && !page ? "Please try again in a moment." : undefined}
      onBack={() => router.canGoBack() ? router.back() : router.replace("/")}
      onRetry={refresh}
      refreshing={isRefetching}
      onRefresh={refresh}
    >
      {page && <PageContent page={page} />}
    </SharedDetailLayout>
  );
}
