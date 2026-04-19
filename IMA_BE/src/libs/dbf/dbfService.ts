import { DBFFile } from "dbffile";
import { QueryBuilder } from "./queryBuilder";

export type RawDbfRow = Record<string, unknown>;

/**
 * Open any .dbf path, optionally map rows. Without `mapRow`, rows are plain field objects from the file.
 */
export class DbfService<T extends Record<string, unknown> = RawDbfRow> {
  private rows: T[] = [];
  private loaded = false;

  constructor(
    private readonly path: string,
    private readonly mapRow?: (row: RawDbfRow) => T
  ) {}

  async load(): Promise<void> {
    const dbf = await DBFFile.open(this.path);
    const raw = await dbf.readRecords();
    this.rows = this.mapRow
      ? raw.map((r) => this.mapRow!(r as RawDbfRow))
      : (raw as T[]);
    this.loaded = true;
  }

  query(): QueryBuilder<T> {
    if (!this.loaded) throw new Error("Call load() first.");
    return new QueryBuilder(this.rows);
  }

  getAll(): T[] {
    if (!this.loaded) throw new Error("Call load() first.");
    return [...this.rows];
  }
}
