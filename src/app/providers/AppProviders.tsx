import { useEffect, type ReactNode } from "react";
import type { QueryClient } from "@tanstack/react-query";

import { DemoSwitcher } from "@/features/demo/components/DemoSwitcher";
import { I18nProvider, type Lang } from "@/i18n";
import { subscribeAuthSession } from "@/backend/auth/auth-session";
import { clearAdminQueries, clearTenantQueries } from "@/backend/query/query-keys";
import { getActiveDataSourceMode } from "@/backend/config/data-source.config";

import { DirectionProvider } from "./DirectionProvider";
import { QueryProvider } from "./QueryProvider";

interface AppProvidersProps {
  queryClient: QueryClient;
  initialLang: Lang;
  children: ReactNode;
}

/** Root application providers preserving per-request QueryClient, SSR i18n, and RTL/LTR direction. */
export function AppProviders({ queryClient, initialLang, children }: AppProvidersProps) {
  useEffect(() => {
    return subscribeAuthSession((scope) => {
      if (scope === "admin") {
        void clearAdminQueries(queryClient);
      } else {
        void clearTenantQueries(queryClient);
      }
    });
  }, [queryClient]);

  const showDemoSwitcher = getActiveDataSourceMode() !== "api";

  return (
    <QueryProvider client={queryClient}>
      <I18nProvider initialLang={initialLang}>
        <DirectionProvider>
          {children}
          {showDemoSwitcher && <DemoSwitcher />}
        </DirectionProvider>
      </I18nProvider>
    </QueryProvider>
  );
}
