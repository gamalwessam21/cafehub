import { useEffect } from "react";
import { useDemo, demo } from "@/state/demo/store";
import { DEMO } from "@/state/demo/config";

/**
 * Background simulation: advances running provisioning jobs one step at a time and
 * settles simulated work whose timer was lost on a page reload (print jobs, online payments).
 */
export function ProvisioningRunner() {
  useEffect(() => {
    const id = window.setInterval(() => {
      const d = useDemo.getState().data;
      for (const r of d.requests.filter((x) => x.provisioning === "running")) demo.tickProvisioning(r.id, !!r.simulateFailure && r.provisioningStep === 2);
      const now = Date.now();
      demo.settleStaleSimulations(now);
    }, DEMO.provisioningStepMs);
    return () => window.clearInterval(id);
  }, []);
  return null;
}
