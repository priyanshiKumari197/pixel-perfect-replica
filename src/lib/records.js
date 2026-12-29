// Shared search, filter and sort used by every table.
export function queryRecords(
  rows,
  filters,
  { searchKeys, typeKey = "type", defaultSort = "date" },
) {
  const query = (filters.q ?? "").trim().toLowerCase();
  const sort = filters.sort ?? defaultSort;
  const direction = (filters.dir ?? "desc") === "asc" ? 1 : -1;
  return rows
    .filter(
      (row) =>
        (!filters.status || row.status === filters.status) &&
        (!filters.type || row[typeKey] === filters.type) &&
        (!query ||
          searchKeys.some((key) =>
            String(row[key] ?? "")
              .toLowerCase()
              .includes(query),
          )),
    )
    .sort((a, b) => {
      const left = a[sort];
      const right = b[sort];
      const order =
        typeof left === "number" ? left - right : String(left).localeCompare(String(right));
      return (order || a.id.localeCompare(b.id)) * direction;
    });
}
