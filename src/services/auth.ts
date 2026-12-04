import api, { StoredSession } from './api';

export type LoginCredentials = {
  /** 10-digit Indian mobile number; `+91` prefix and spaces are accepted. */
  mobileNumber: string;
  password: string;
};

export type Session = StoredSession;
export type Driver = Session['driver'];

type LoginResponse = {
  success: true;
  message: string;
  data: {
    user: { id: string; driverName: string; mobileNumber: string; companyId: string; role: 'DRIVER' };
    accessToken: string;
    refreshToken: string;
    tokenType: 'Bearer';
    /** Access token lifetime in seconds (2 hours). */
    expiresIn: number;
  };
};

/** Removes spaces, dashes and the +91 / 0 prefix, leaving the 10 digits. */
export const normalizeMobileNumber = (value: string) => {
  const digits = value.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  return digits;
};

/** True for a valid 10-digit Indian mobile number (starts with 6-9). */
export const isValidMobileNumber = (value: string) => /^[6-9]\d{9}$/.test(normalizeMobileNumber(value));

/** POST /api/auth/login with role DRIVER. Throws an AxiosError (401 RDL54004 for wrong credentials). */
export async function login({ mobileNumber, password }: LoginCredentials): Promise<Session> {
  const { data } = await api.post<LoginResponse>('/api/auth/login', {
    mobileNumber: normalizeMobileNumber(mobileNumber),
    password,
    role: 'DRIVER',
  });
  const { user, accessToken, refreshToken } = data.data;
  return {
    accessToken,
    refreshToken,
    driver: {
      id: user.id,
      driverName: user.driverName,
      mobileNumber: user.mobileNumber,
      companyId: user.companyId,
    },
  };
}

/** POST /api/auth/logout: ends the session and deletes this phone's push registration. */
export async function logout(): Promise<void> {
  await api.post('/api/auth/logout');
}

/** True when a value restored from storage is a usable session. */
export const isValidSession = (value: unknown): value is Session => {
  const s = value as Partial<Session> | null;
  return (
    !!s &&
    typeof s.accessToken === 'string' &&
    typeof s.refreshToken === 'string' &&
    typeof s.driver?.driverName === 'string'
  );
};
