export function onlyDigits(value: string): string {
  return value.replace(/\D/g, '');
}

/** Formata progressivamente um telefone brasileiro: (11) 98765-4321. */
export function formatPhoneBR(value: string): string {
  const d = onlyDigits(value).slice(0, 11);
  if (d.length === 0) return '';
  if (d.length <= 2) return `(${d}`;
  const ddd = d.slice(0, 2);
  const rest = d.slice(2);
  if (rest.length <= 4) return `(${ddd}) ${rest}`;
  if (d.length === 11) return `(${ddd}) ${rest.slice(0, 5)}-${rest.slice(5)}`;
  return `(${ddd}) ${rest.slice(0, 4)}-${rest.slice(4)}`;
}

/** Aceita fixo (10 dígitos) ou celular (11 dígitos começando com 9). */
export function isValidPhoneBR(value: string): boolean {
  const d = onlyDigits(value);
  const ddd = Number(d.slice(0, 2));
  if (ddd < 11 || ddd > 99) return false;
  if (d.length === 11) return d[2] === '9';
  return d.length === 10;
}

/** Exibe o telefone parcialmente oculto: (11) 9••••-4321. */
export function maskPhone(value: string): string {
  const d = onlyDigits(value);
  if (d.length < 10) return formatPhoneBR(d);
  const ddd = d.slice(0, 2);
  const last = d.slice(-4);
  const first = d.length === 11 ? d[2] : '';
  return `(${ddd}) ${first}••••-${last}`;
}
