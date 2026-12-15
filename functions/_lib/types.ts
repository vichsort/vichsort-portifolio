/**
 * The part of the Cloudflare runtime the API uses. Written here instead of installing
 * @cloudflare/workers-types, whose globals clash with the DOM ones the site is checked with.
 */

export type SqlValue = string | number | null;

export interface Statement {
  bind(...values: SqlValue[]): Statement;
  first(): Promise<unknown>;
  run(): Promise<unknown>;
}

/** The D1 binding. */
export interface Database {
  prepare(sql: string): Statement;
  /** Runs in order, in one transaction. */
  batch(statements: Statement[]): Promise<unknown>;
}

export interface Env {
  /** Missing until the binding is set in wrangler.toml. */
  DB?: Database;
}

/** Location of the request (request.cf). Each field may be missing. */
export interface Location {
  country?: string;
  region?: string;
  city?: string;
}

export interface Context {
  request: Request & { cf?: Location };
  env: Env;
  waitUntil(promise: Promise<unknown>): void;
}
