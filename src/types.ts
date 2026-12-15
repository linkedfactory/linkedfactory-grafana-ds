import { DataSourceJsonData } from '@grafana/data';
import { DataQuery } from '@grafana/schema';

export type PropertySpec = string[]

export interface LFQuery extends DataQuery {
  type: "kvin" | "sparql";
  item: string;
  propertyPath: PropertySpec[];
  operator: string;
  scale: number;
  sparql: string;
  model: string;
}

export const defaultQuery: Partial<LFQuery> = {
  type: "kvin",
  propertyPath: [[]]
};

/**
 * These are options configured for each DataSource instance
 */
export interface LFDataSourceOptions extends DataSourceJsonData {
  /** Base URL of the LinkedFactory Pod; KVIN is served at <url>/kvin and SPARQL at <url>/sparql */
  url?: string;
  /** If true, the KVIN and SPARQL endpoints are configured separately via kvinUrl and sparqlUrl */
  separateEndpoints?: boolean;
  /** Full URL of the KVIN endpoint (used if separateEndpoints is true) */
  kvinUrl?: string;
  /** Full URL of the SPARQL endpoint (used if separateEndpoints is true) */
  sparqlUrl?: string;
  /** If true, no SPARQL endpoint is used, e.g. for systems that only provide a KVIN-compatible API */
  sparqlDisabled?: boolean;
  user?: string;
  password?: string;
}

/**
 * Value that is used in the backend, but never sent over HTTP to the frontend
 */
export interface LFSecureJsonData {
  apiKey?: string;
}

export const DEFAULT_MODEL = 'http://linkedfactory.github.io/data/';

export interface LFEndpoints {
  kvin: string;
  /** URL of the SPARQL endpoint, empty if SPARQL is disabled or not configured */
  sparql: string;
}

const trimTrailingSlashes = (url: string) => url.trim().replace(/\/+$/, '');

/**
 * Returns the base URL of the LinkedFactory Pod. Older configurations pointed
 * directly to the former KVIN endpoint (<base>/linkedfactory), hence this suffix is stripped.
 */
export function baseUrl(url?: string): string {
  return trimTrailingSlashes(url || '').replace(/\/linkedfactory$/, '');
}

/**
 * Determines the KVIN and SPARQL endpoints from the data source configuration.
 */
export function resolveEndpoints(options: LFDataSourceOptions): LFEndpoints {
  const base = baseUrl(options.url);
  const derived = { kvin: base ? base + '/kvin' : '', sparql: base ? base + '/sparql' : '' };
  const endpoints = !options.separateEndpoints
    ? derived
    : {
        kvin: trimTrailingSlashes(options.kvinUrl || '') || derived.kvin,
        sparql: trimTrailingSlashes(options.sparqlUrl || '') || derived.sparql,
      };
  return options.sparqlDisabled ? { ...endpoints, sparql: '' } : endpoints;
}
