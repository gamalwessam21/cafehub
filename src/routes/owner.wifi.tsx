import { createFileRoute } from "@tanstack/react-router";
import { OwnerWifiPage } from "@/features/owner/pages/OwnerWifiPage";

export const Route = createFileRoute("/owner/wifi")({ component: OwnerWifiPage });
