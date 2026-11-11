import { queryOptions } from "@tanstack/react-query";
import { listPublicProducts } from "./products.functions";

export const catalogQuery = queryOptions({
  queryKey: ["catalog"],
  queryFn: () => listPublicProducts(),
  staleTime: 0,
  refetchOnWindowFocus: true,
});
