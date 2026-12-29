import { useCallback, useState } from "react";
import { useNavigate, useSearch } from "@tanstack/react-router";

function merge(previous, patch) {
  // Changing what is listed goes back to page one; opening a record does not.
  const next =
    "view" in patch ? { ...previous, ...patch } : { ...previous, page: undefined, ...patch };
  return Object.fromEntries(
    Object.entries(next).filter(([, value]) => value !== undefined && value !== ""),
  );
}

// Pages keep filters in the address so a filtered view can be shared or bookmarked.
export function useUrlFilters() {
  const filters = useSearch({ strict: false });
  const navigate = useNavigate();
  const setFilters = useCallback(
    (patch) =>
      navigate({
        to: ".",
        search: (previous) => merge(previous, patch),
        replace: true,
        resetScroll: false,
      }),
    [navigate],
  );
  return [filters, setFilters];
}

// Tables embedded in another page keep their filters to themselves.
export function useLocalFilters() {
  const [filters, update] = useState({});
  const setFilters = useCallback((patch) => update((previous) => merge(previous, patch)), []);
  return [filters, setFilters];
}
