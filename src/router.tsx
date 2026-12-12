import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  // One client per request: a module-level QueryClient leaks cached data between SSR requests.
  const queryClient = new QueryClient();

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    // Lets Query own freshness; set caching defaults on the QueryClient, not the router.
    defaultPreloadStaleTime: 0,
    // Soft cross-fade between pages (styled in styles.css). Only when the path changes, so filters, tabs and
    // other search-param updates stay instant.
    defaultViewTransition: { types: ({ pathChanged }) => (pathChanged ? ["page"] : false) },
  });

  return router;
};
