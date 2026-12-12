import { getActiveDataSourceMode } from "@/backend/config/data-source.config";
import type { DataSourceMode } from "@/backend/config/environment";

export type { DataSourceMode };

export interface AppConfig {
  /** Active data source mode. Defaults to "demo" until backend integration is enabled. */
  dataMode: DataSourceMode;
}

export const appConfig: AppConfig = {
  get dataMode(): DataSourceMode {
    return getActiveDataSourceMode();
  },
};
