export const validators = {
  name: (v) => (v.trim().length >= 2 ? '' : 'Nama minimal 2 karakter'),
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Format email tidak valid'),
  password: (v) =>
    v.length >= 8 && /\d/.test(v) ? '' : 'Password minimal 8 karakter dan mengandung angka',
  confirm: (v, all) => (v === all.password ? '' : 'Konfirmasi password tidak cocok'),
  phone: (v) =>
    /^(\+62|62|0)8\d{7,11}$/.test(v.replace(/[\s-]/g, '')) ? '' : 'Nomor telepon tidak valid',
  required: (v) => (v.trim() ? '' : 'Wajib diisi'),
};

export function validateAll(rules, values) {
  const errors = {};
  Object.keys(rules).forEach((key) => {
    const err = rules[key](values[key] ?? '', values);
    if (err) errors[key] = err;
  });
  return errors;
}
