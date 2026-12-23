import { afterEach, describe, expect, it } from 'vitest';
import { relayerSecret } from '../relayer';

const KEY = `S${'A'.repeat(55)}`;

describe('RELAYER_SECRET', () => {
  afterEach(() => {
    delete process.env.RELAYER_SECRET;
  });

  it.each([KEY, `${KEY}\n`, ` ${KEY} \r\n`, `"${KEY}"`, `'${KEY}'`])('reads %j as the bare key', (value) => {
    process.env.RELAYER_SECRET = value;
    expect(relayerSecret()).toBe(KEY);
  });

  it('is undefined when unset or empty', () => {
    expect(relayerSecret()).toBeUndefined();
    process.env.RELAYER_SECRET = '  ';
    expect(relayerSecret()).toBeUndefined();
  });
});
