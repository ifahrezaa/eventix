import * as Crypto from 'expo-crypto';
import { secureStorage } from './storage';

// Mock backend. Replace the bodies with Firebase/Supabase calls; the UI only depends on these signatures.
const USERS_KEY = 'gigtix.users';
const SESSION_KEY = 'gigtix.session';
const DEMO_ADMIN = { id: 'admin_demo', name: 'Admin GigTix', email: 'admin@gigtix.demo', phone: '', role: 'admin', provider: 'demo' };
const DEMO_STAFF = { id: 'staff_demo', name: 'Petugas GigTix', email: 'petugas@gigtix.demo', phone: '', role: 'staff', provider: 'demo' };

const hash = (email, password) =>
  Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${email}:${password}`);

async function readUsers() {
  const raw = await secureStorage.get(USERS_KEY);
  return raw ? JSON.parse(raw) : [];
}

const publicUser = ({ passwordHash, ...user }) => user;

async function startSession(user) {
  await secureStorage.set(SESSION_KEY, user.email);
  return publicUser(user);
}

export async function restoreSession() {
  const email = await secureStorage.get(SESSION_KEY);
  if (!email) return null;
  if (email === DEMO_ADMIN.email) return DEMO_ADMIN;
  if (email === DEMO_STAFF.email) return DEMO_STAFF;
  const user = (await readUsers()).find((u) => u.email === email);
  return user ? publicUser(user) : null;
}

export async function register({ name, email, password, phone }) {
  const users = await readUsers();
  const normalized = email.trim().toLowerCase();
  if (normalized === DEMO_ADMIN.email || normalized === DEMO_STAFF.email) throw new Error('Email sudah terdaftar');
  if (users.some((u) => u.email === normalized)) {
    throw new Error('Email sudah terdaftar');
  }
  const user = {
    id: `u_${Date.now()}`,
    name: name.trim(),
    email: normalized,
    phone: phone.trim(),
    provider: 'password',
    role: 'customer',
    passwordHash: await hash(normalized, password),
  };
  await secureStorage.set(USERS_KEY, JSON.stringify([...users, user]));
  return publicUser(user);
}

export async function login({ email, password }) {
  const normalized = email.trim().toLowerCase();
  if (normalized === DEMO_ADMIN.email) {
    if (password !== 'Admin12345') throw new Error('Email atau password salah');
    return startSession(DEMO_ADMIN);
  }
  if (normalized === DEMO_STAFF.email) {
    if (password !== 'Petugas12345') throw new Error('Email atau password salah');
    return startSession(DEMO_STAFF);
  }
  const user = (await readUsers()).find((u) => u.email === normalized);
  if (!user || user.passwordHash !== (await hash(normalized, password))) {
    throw new Error('Email atau password salah');
  }
  return startSession(user);
}

export async function loginWithGoogle(profile) {
  if ([DEMO_ADMIN.email, DEMO_STAFF.email].includes(profile.email?.trim().toLowerCase())) {
    throw new Error('Gunakan login demo untuk email ini');
  }
  const users = await readUsers();
  let user = users.find((u) => u.email === profile.email);
  if (!user) {
    user = {
      id: `g_${profile.id}`,
      name: profile.name,
      email: profile.email,
      phone: '',
      avatar: profile.picture,
      provider: 'google',
      role: 'customer',
    };
    await secureStorage.set(USERS_KEY, JSON.stringify([...users, user]));
  }
  return startSession(user);
}

export async function forgotPassword(email) {
  // Respond identically whether or not the email exists, so the form can't probe registered emails.
  await readUsers();
  return { sent: true, email: email.trim().toLowerCase() };
}

export async function updateProfile(email, patch) {
  const users = await readUsers();
  const next = users.map((u) => (u.email === email ? { ...u, ...patch } : u));
  await secureStorage.set(USERS_KEY, JSON.stringify(next));
  return publicUser(next.find((u) => u.email === email));
}

export async function logout() {
  await secureStorage.remove(SESSION_KEY);
}
