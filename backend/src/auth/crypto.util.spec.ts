import { hashPassword, signJwt, verifyJwt, verifyPassword } from './crypto.util';

describe('Crypto & JWT Security Utilities', () => {
  it('hashes and verifies passwords with scrypt timingSafeEqual', () => {
    const hash = hashPassword('medlink123');
    expect(hash).toContain(':');
    expect(verifyPassword('medlink123', hash)).toBe(true);
    expect(verifyPassword('wrong-pass', hash)).toBe(false);
  });

  it('signs and verifies valid JWTs and rejects tampered tokens', () => {
    const token = signJwt({
      sub: 'usr-1',
      email: 'hana.bekele@medlink.et',
      role: 'DOCTOR',
      institutionId: 'inst-1',
      hospitalSlug: 'amanuel',
    });

    const payload = verifyJwt(token);
    expect(payload).not.toBeNull();
    expect(payload?.role).toBe('DOCTOR');
    expect(payload?.hospitalSlug).toBe('amanuel');

    const tampered = `${token.slice(0, -4)}xxxx`;
    expect(verifyJwt(tampered)).toBeNull();
  });
});
