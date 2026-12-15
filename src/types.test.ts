import { resolveEndpoints } from './types';

describe('resolveEndpoints', () => {
  it('derives KVIN and SPARQL endpoints from the base URL', () => {
    expect(resolveEndpoints({ url: 'http://pod:8080/' })).toEqual({
      kvin: 'http://pod:8080/kvin',
      sparql: 'http://pod:8080/sparql',
    });
  });

  it('migrates legacy URLs pointing to /linkedfactory', () => {
    expect(resolveEndpoints({ url: 'http://pod:8080/linkedfactory/' })).toEqual({
      kvin: 'http://pod:8080/kvin',
      sparql: 'http://pod:8080/sparql',
    });
  });

  it('uses separately configured endpoints', () => {
    expect(
      resolveEndpoints({
        url: 'http://pod:8080',
        separateEndpoints: true,
        kvinUrl: 'http://kvin-host/api/kvin/',
        sparqlUrl: 'http://sparql-host/query',
      })
    ).toEqual({ kvin: 'http://kvin-host/api/kvin', sparql: 'http://sparql-host/query' });
  });

  it('falls back to the base URL for empty separate endpoints', () => {
    expect(resolveEndpoints({ url: 'http://pod:8080', separateEndpoints: true, sparqlUrl: 'http://other/sparql' })).toEqual({
      kvin: 'http://pod:8080/kvin',
      sparql: 'http://other/sparql',
    });
  });

  it('returns no SPARQL endpoint if SPARQL is disabled', () => {
    expect(resolveEndpoints({ url: 'http://pod:8080', sparqlDisabled: true })).toEqual({
      kvin: 'http://pod:8080/kvin',
      sparql: '',
    });
    expect(
      resolveEndpoints({ url: 'http://pod:8080', separateEndpoints: true, sparqlUrl: 'http://other/sparql', sparqlDisabled: true }).sparql
    ).toBe('');
  });

  it('ignores separate endpoints when disabled', () => {
    expect(resolveEndpoints({ url: 'http://pod:8080', kvinUrl: 'http://x/kvin' }).kvin).toBe('http://pod:8080/kvin');
  });
});
