import { describe, expect, it } from 'vitest';
import { fixedPath } from '../fixedFiles.ts';

describe('fixedPath', () => {
  it('the certificate of a certification has a fixed address', () => {
    expect(
      fixedPath('certification', 'databricks-fundamentals', 'certificate.pdf'),
    ).toBe('certificates/databricks-fundamentals.pdf');
  });

  it('other files and other types keep the hashed name', () => {
    expect(fixedPath('certification', 'aws', 'cover.png')).toBeNull();
    expect(fixedPath('project', 'plante', 'certificate.pdf')).toBeNull();
  });
});
