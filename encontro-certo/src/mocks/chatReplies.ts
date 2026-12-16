/** Frases usadas pelos usuários fictícios no chat (simulação). */

export const HOST_GREETINGS = [
  'Oi, {name}! Que bom que você topou 😊 Já estou animado pro jantar.',
  'Oi, {name}! Aceitei com o maior prazer. Combinado então?',
  'Olá, {name}! Vai ser ótimo te conhecer. Alguma restrição alimentar?',
];

export const GUEST_GREETINGS = [
  'Oii! Obrigada por aceitar 😊 Tô ansiosa pra conhecer o lugar.',
  'Oi! Que legal, adorei a escolha do restaurante.',
  'Olá! Combinado! Te encontro lá no horário?',
];

export const GENERIC_REPLIES = [
  'Perfeito! 😄',
  'Combinado, te vejo lá.',
  'Haha, adorei. Conta mais!',
  'Ótimo! Chego uns 5 minutinhos antes.',
  'Pode deixar 👍',
  'Boa! Já estou com fome só de pensar.',
];

export function pick<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

export function fillName(template: string, name: string): string {
  return template.replace('{name}', name);
}
