import { loadSeedSchedule } from '@/data/loadSeed';
import {
  classifyIdentifier,
  DEMO_CREDENTIALS,
  validateLogin,
  verifyCredentials,
} from '../mockAuth';

const { driver } = loadSeedSchedule();

describe('mockAuth', () => {
  it('classifies emails and phone numbers', () => {
    expect(classifyIdentifier('driver@49x.bus')).toBe('email');
    expect(classifyIdentifier('+49 170 123 4567')).toBe('phone');
    expect(classifyIdentifier('01701234567')).toBe('phone');
    expect(classifyIdentifier('not-valid')).toBeNull();
    expect(classifyIdentifier('123')).toBeNull();
  });

  it('validates required and malformed fields', () => {
    expect(validateLogin('', '')).toEqual({
      identifier: 'identifierRequired',
      password: 'passwordRequired',
    });
    expect(validateLogin('abc', '123456')).toEqual({
      identifier: 'identifierInvalid',
    });
    expect(validateLogin(DEMO_CREDENTIALS.identifier, DEMO_CREDENTIALS.password)).toEqual({});
  });

  it('accepts either email or phone with the mock password', () => {
    expect(verifyCredentials(driver, 'DRIVER@49X.BUS', DEMO_CREDENTIALS.password)).toBe(true);
    expect(verifyCredentials(driver, '+491701234567', DEMO_CREDENTIALS.password)).toBe(true);
    expect(verifyCredentials(driver, '+49 (170) 123-4567', DEMO_CREDENTIALS.password)).toBe(true);
    expect(verifyCredentials(driver, 'driver@49x.bus', 'wrong')).toBe(false);
    expect(verifyCredentials(driver, 'other@49x.bus', DEMO_CREDENTIALS.password)).toBe(false);
  });
});
