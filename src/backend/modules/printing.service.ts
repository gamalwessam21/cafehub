import { apiClient } from "../client/api-client";
import type {
  ConnectorFailureRequest,
  CreatePrintConnectorRequest,
  CreateStationRequest,
  OffsetPageOfStationResponse,
  PrintConnectorCreatedResponse,
  PrintConnectorResponse,
  PrintJobResponse,
  PrintRouteResponse,
  PrinterLifecycleRequest,
  PrinterResponse,
  RegisterPrinterRequest,
  SetPrintRouteRequest,
  StationLifecycleRequest,
  StationResponse,
  StationStatus,
  UpdatePrinterRequest,
  UpdateStationRequest,
} from "../contracts/swagger.types";

/** TenantPrintConnector: POST /t/{slug}/api/v1/connector/print/claim */
export function postConnectorPrintClaim(slug: string, signal?: AbortSignal): Promise<PrintJobResponse> {
  return apiClient.request<PrintJobResponse>({ method: "POST", path: "/t/{slug}/api/v1/connector/print/claim", tenantSlug: slug, authScope: "tenant", signal });
}

/** TenantPrintConnector: POST /t/{slug}/api/v1/connector/print/jobs/{jobId}/succeeded */
export function postConnectorPrintJobsByJobIdSucceeded(slug: string, jobId: string, signal?: AbortSignal): Promise<PrintJobResponse> {
  return apiClient.request<PrintJobResponse>({ method: "POST", path: `/t/{slug}/api/v1/connector/print/jobs/${encodeURIComponent(String(jobId))}/succeeded`, tenantSlug: slug, authScope: "tenant", signal });
}

/** TenantPrintConnector: POST /t/{slug}/api/v1/connector/print/jobs/{jobId}/failed */
export function postConnectorPrintJobsByJobIdFailed(slug: string, jobId: string, body: ConnectorFailureRequest, signal?: AbortSignal): Promise<PrintJobResponse> {
  return apiClient.request<PrintJobResponse>({ method: "POST", path: `/t/{slug}/api/v1/connector/print/jobs/${encodeURIComponent(String(jobId))}/failed`, tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantPrintConnectors: GET /t/{slug}/api/v1/branches/{branchId}/print-connectors */
export function getBranchesByBranchIdPrintConnectors(slug: string, branchId: string, signal?: AbortSignal): Promise<(PrintConnectorResponse)[]> {
  return apiClient.request<(PrintConnectorResponse)[]>({ method: "GET", path: `/t/{slug}/api/v1/branches/${encodeURIComponent(String(branchId))}/print-connectors`, tenantSlug: slug, authScope: "tenant", signal });
}

/** TenantPrintConnectors: POST /t/{slug}/api/v1/branches/{branchId}/print-connectors */
export function postBranchesByBranchIdPrintConnectors(slug: string, branchId: string, body: CreatePrintConnectorRequest, signal?: AbortSignal): Promise<PrintConnectorCreatedResponse> {
  return apiClient.request<PrintConnectorCreatedResponse>({ method: "POST", path: `/t/{slug}/api/v1/branches/${encodeURIComponent(String(branchId))}/print-connectors`, tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantPrintConnectors: POST /t/{slug}/api/v1/branches/{branchId}/print-connectors/{connectorId}/revoke */
export function postBranchesByBranchIdPrintConnectorsByConnectorIdRevoke(slug: string, branchId: string, connectorId: string, signal?: AbortSignal): Promise<PrintConnectorResponse> {
  return apiClient.request<PrintConnectorResponse>({ method: "POST", path: `/t/{slug}/api/v1/branches/${encodeURIComponent(String(branchId))}/print-connectors/${encodeURIComponent(String(connectorId))}/revoke`, tenantSlug: slug, authScope: "tenant", signal });
}

/** TenantPrinters: GET /t/{slug}/api/v1/branches/{branchId}/printers */
export function getBranchesByBranchIdPrinters(slug: string, branchId: string, signal?: AbortSignal): Promise<(PrinterResponse)[]> {
  return apiClient.request<(PrinterResponse)[]>({ method: "GET", path: `/t/{slug}/api/v1/branches/${encodeURIComponent(String(branchId))}/printers`, tenantSlug: slug, authScope: "tenant", signal });
}

/** TenantPrinters: POST /t/{slug}/api/v1/branches/{branchId}/printers */
export function postBranchesByBranchIdPrinters(slug: string, branchId: string, body: RegisterPrinterRequest, signal?: AbortSignal): Promise<PrinterResponse> {
  return apiClient.request<PrinterResponse>({ method: "POST", path: `/t/{slug}/api/v1/branches/${encodeURIComponent(String(branchId))}/printers`, tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantPrinters: PUT /t/{slug}/api/v1/branches/{branchId}/printers/{printerId} */
export function putBranchesByBranchIdPrintersByPrinterId(slug: string, branchId: string, printerId: string, body: UpdatePrinterRequest, signal?: AbortSignal): Promise<PrinterResponse> {
  return apiClient.request<PrinterResponse>({ method: "PUT", path: `/t/{slug}/api/v1/branches/${encodeURIComponent(String(branchId))}/printers/${encodeURIComponent(String(printerId))}`, tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantPrinters: POST /t/{slug}/api/v1/branches/{branchId}/printers/{printerId}/deactivate */
export function postBranchesByBranchIdPrintersByPrinterIdDeactivate(slug: string, branchId: string, printerId: string, body: PrinterLifecycleRequest, signal?: AbortSignal): Promise<PrinterResponse> {
  return apiClient.request<PrinterResponse>({ method: "POST", path: `/t/{slug}/api/v1/branches/${encodeURIComponent(String(branchId))}/printers/${encodeURIComponent(String(printerId))}/deactivate`, tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantPrinters: POST /t/{slug}/api/v1/branches/{branchId}/printers/{printerId}/reactivate */
export function postBranchesByBranchIdPrintersByPrinterIdReactivate(slug: string, branchId: string, printerId: string, body: PrinterLifecycleRequest, signal?: AbortSignal): Promise<PrinterResponse> {
  return apiClient.request<PrinterResponse>({ method: "POST", path: `/t/{slug}/api/v1/branches/${encodeURIComponent(String(branchId))}/printers/${encodeURIComponent(String(printerId))}/reactivate`, tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantPrintJobs: GET /t/{slug}/api/v1/branches/{branchId}/print-jobs */
export function getBranchesByBranchIdPrintJobs(slug: string, branchId: string, query?: { status?: string; printerId?: string; documentType?: string }, signal?: AbortSignal): Promise<(PrintJobResponse)[]> {
  return apiClient.request<(PrintJobResponse)[]>({ method: "GET", path: `/t/{slug}/api/v1/branches/${encodeURIComponent(String(branchId))}/print-jobs`, tenantSlug: slug, authScope: "tenant", query, signal });
}

/** TenantPrintJobs: POST /t/{slug}/api/v1/branches/{branchId}/print-jobs/{jobId}/cancel */
export function postBranchesByBranchIdPrintJobsByJobIdCancel(slug: string, branchId: string, jobId: string, signal?: AbortSignal): Promise<PrintJobResponse> {
  return apiClient.request<PrintJobResponse>({ method: "POST", path: `/t/{slug}/api/v1/branches/${encodeURIComponent(String(branchId))}/print-jobs/${encodeURIComponent(String(jobId))}/cancel`, tenantSlug: slug, authScope: "tenant", signal });
}

/** TenantPrintJobs: POST /t/{slug}/api/v1/branches/{branchId}/print-jobs/{jobId}/requeue */
export function postBranchesByBranchIdPrintJobsByJobIdRequeue(slug: string, branchId: string, jobId: string, signal?: AbortSignal): Promise<PrintJobResponse> {
  return apiClient.request<PrintJobResponse>({ method: "POST", path: `/t/{slug}/api/v1/branches/${encodeURIComponent(String(branchId))}/print-jobs/${encodeURIComponent(String(jobId))}/requeue`, tenantSlug: slug, authScope: "tenant", signal });
}

/** TenantPrintRoutes: GET /t/{slug}/api/v1/branches/{branchId}/print-routes */
export function getBranchesByBranchIdPrintRoutes(slug: string, branchId: string, signal?: AbortSignal): Promise<(PrintRouteResponse)[]> {
  return apiClient.request<(PrintRouteResponse)[]>({ method: "GET", path: `/t/{slug}/api/v1/branches/${encodeURIComponent(String(branchId))}/print-routes`, tenantSlug: slug, authScope: "tenant", signal });
}

/** TenantPrintRoutes: PUT /t/{slug}/api/v1/branches/{branchId}/print-routes */
export function putBranchesByBranchIdPrintRoutes(slug: string, branchId: string, body: SetPrintRouteRequest, signal?: AbortSignal): Promise<PrintRouteResponse> {
  return apiClient.request<PrintRouteResponse>({ method: "PUT", path: `/t/{slug}/api/v1/branches/${encodeURIComponent(String(branchId))}/print-routes`, tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantStations: GET /t/{slug}/api/v1/branches/{branchId}/stations */
export function getBranchesByBranchIdStations(slug: string, branchId: string, query?: { BranchId?: string; Page?: number | string; PageSize?: number | string; IncludeTotalCount?: boolean; Status?: StationStatus }, signal?: AbortSignal): Promise<OffsetPageOfStationResponse> {
  return apiClient.request<OffsetPageOfStationResponse>({ method: "GET", path: `/t/{slug}/api/v1/branches/${encodeURIComponent(String(branchId))}/stations`, tenantSlug: slug, authScope: "tenant", query, signal });
}

/** TenantStations: POST /t/{slug}/api/v1/branches/{branchId}/stations */
export function postBranchesByBranchIdStations(slug: string, branchId: string, body: CreateStationRequest, signal?: AbortSignal): Promise<StationResponse> {
  return apiClient.request<StationResponse>({ method: "POST", path: `/t/{slug}/api/v1/branches/${encodeURIComponent(String(branchId))}/stations`, tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantStations: GET /t/{slug}/api/v1/branches/{branchId}/stations/{stationId} */
export function getBranchesByBranchIdStationsByStationId(slug: string, branchId: string, stationId: string, signal?: AbortSignal): Promise<StationResponse> {
  return apiClient.request<StationResponse>({ method: "GET", path: `/t/{slug}/api/v1/branches/${encodeURIComponent(String(branchId))}/stations/${encodeURIComponent(String(stationId))}`, tenantSlug: slug, authScope: "tenant", signal });
}

/** TenantStations: PUT /t/{slug}/api/v1/branches/{branchId}/stations/{stationId} */
export function putBranchesByBranchIdStationsByStationId(slug: string, branchId: string, stationId: string, body: UpdateStationRequest, signal?: AbortSignal): Promise<StationResponse> {
  return apiClient.request<StationResponse>({ method: "PUT", path: `/t/{slug}/api/v1/branches/${encodeURIComponent(String(branchId))}/stations/${encodeURIComponent(String(stationId))}`, tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantStations: POST /t/{slug}/api/v1/branches/{branchId}/stations/{stationId}/deactivate */
export function postBranchesByBranchIdStationsByStationIdDeactivate(slug: string, branchId: string, stationId: string, body: StationLifecycleRequest, signal?: AbortSignal): Promise<StationResponse> {
  return apiClient.request<StationResponse>({ method: "POST", path: `/t/{slug}/api/v1/branches/${encodeURIComponent(String(branchId))}/stations/${encodeURIComponent(String(stationId))}/deactivate`, tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantStations: POST /t/{slug}/api/v1/branches/{branchId}/stations/{stationId}/reactivate */
export function postBranchesByBranchIdStationsByStationIdReactivate(slug: string, branchId: string, stationId: string, body: StationLifecycleRequest, signal?: AbortSignal): Promise<StationResponse> {
  return apiClient.request<StationResponse>({ method: "POST", path: `/t/{slug}/api/v1/branches/${encodeURIComponent(String(branchId))}/stations/${encodeURIComponent(String(stationId))}/reactivate`, tenantSlug: slug, authScope: "tenant", body, signal });
}
