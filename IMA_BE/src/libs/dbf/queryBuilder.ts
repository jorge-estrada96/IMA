export type SortDirection = "asc" | "desc";

/** In-memory filter / search / sort / join / paginate for any row shape. */
export class QueryBuilder<T extends Record<string, unknown> = Record<string, unknown>> {
  private readonly original: T[];
  private result: T[];

  constructor(data: readonly T[]) {
    this.original = [...data];
    this.result = [...data];
  }

  filter(fn: (item: T) => boolean): this {
    this.result = this.result.filter(fn);
    return this;
  }

  search(term: string, fields: string[]): this {
    const t = term.trim().toLowerCase();
    if (!t || fields.length === 0) return this;
    this.result = this.result.filter((item) =>
      fields.some((field) => {
        const value = item[field];
        return (
          value !== undefined &&
          value !== null &&
          String(value).toLowerCase().includes(t)
        );
      })
    );
    return this;
  }

  sortBy(field: string, direction: SortDirection = "asc"): this {
    const dir = direction === "desc" ? -1 : 1;
    this.result = [...this.result].sort((a, b) => {
      const aStr = String(a[field] ?? "");
      const bStr = String(b[field] ?? "");
      if (aStr < bStr) return -1 * dir;
      if (aStr > bStr) return 1 * dir;
      return 0;
    });
    return this;
  }

  join<U extends Record<string, unknown>>(
    otherData: readonly U[],
    key: string,
    foreignKey: string = key
  ): QueryBuilder<T & U> {
    const map = new Map<string, U>();
    for (const item of otherData) {
      const raw = item[foreignKey];
      const k = raw !== undefined && raw !== null ? String(raw).trim() : "";
      if (k) map.set(k, item);
    }
    const merged = this.result.map((item) => {
      const raw = item[key];
      const k = raw !== undefined && raw !== null ? String(raw).trim() : "";
      const other = k ? map.get(k) : undefined;
      return { ...item, ...(other ?? {}) } as T & U;
    });
    return new QueryBuilder(merged);
  }

  paginate(page = 1, limit = 20): this {
    const safePage = Math.max(1, Math.floor(page));
    const safeLimit = Math.max(1, Math.floor(limit));
    const start = (safePage - 1) * safeLimit;
    this.result = this.result.slice(start, start + safeLimit);
    return this;
  }

  get(): T[] {
    return this.result;
  }

  count(): number {
    return this.result.length;
  }

  reset(): this {
    this.result = [...this.original];
    return this;
  }
}
