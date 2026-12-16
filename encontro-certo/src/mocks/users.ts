import type { Gender, User } from '@/domain/types';

/**
 * Perfis fictícios para popular o app sem backend.
 * Fotos: rosto (placeholder do pravatar.cc) + fotos "de estilo de vida"
 * (picsum.photos com seed fixa). Em produção as fotos vêm do storage da API.
 */

const face = (img: number) => `https://i.pravatar.cc/600?img=${img}`;
const lifestyle = (seed: string) => `https://picsum.photos/seed/${seed}/600/800`;

interface MockProfile {
  id: string;
  name: string;
  age: number;
  gender: Gender;
  bio: string;
  faceImg: number;
  extraPhotos: number;
}

const PROFILES: MockProfile[] = [
  // Homens (anfitriões dos encontros)
  { id: 'user_rafael', name: 'Rafael', age: 32, gender: 'male', faceImg: 12, extraPhotos: 3, bio: 'Arquiteto, viciado em massa fresca e conversas longas. Topo dividir a sobremesa.' },
  { id: 'user_lucas', name: 'Lucas', age: 29, gender: 'male', faceImg: 13, extraPhotos: 2, bio: 'Engenheiro de software e cozinheiro de fim de semana. Carne na brasa é minha fraqueza.' },
  { id: 'user_bruno', name: 'Bruno', age: 35, gender: 'male', faceImg: 59, extraPhotos: 4, bio: 'Professor de história, apaixonado por vinho e por boas histórias.' },
  { id: 'user_thiago', name: 'Thiago', age: 31, gender: 'male', faceImg: 53, extraPhotos: 2, bio: 'Fotógrafo. Prefiro lugares com boa luz e gente sem pressa.' },
  { id: 'user_marcelo', name: 'Marcelo', age: 38, gender: 'male', faceImg: 51, extraPhotos: 3, bio: 'Músico nas horas vagas, advogado nas outras. Bom papo garantido.' },
  { id: 'user_diego', name: 'Diego', age: 27, gender: 'male', faceImg: 68, extraPhotos: 2, bio: 'Corro de manhã para comer sem culpa à noite. Um bom drink fecha o dia.' },
  // Mulheres (enviam interesse)
  { id: 'user_ana', name: 'Ana', age: 28, gender: 'female', faceImg: 5, extraPhotos: 3, bio: 'Jornalista, curiosa e fã de restaurantes escondidos.' },
  { id: 'user_juliana', name: 'Juliana', age: 31, gender: 'female', faceImg: 26, extraPhotos: 2, bio: 'Médica veterinária. Um bom vinho e risada fácil.' },
  { id: 'user_camila', name: 'Camila', age: 26, gender: 'female', faceImg: 16, extraPhotos: 4, bio: 'Designer, amo brunch e conhecer gente nova.' },
  { id: 'user_beatriz', name: 'Beatriz', age: 33, gender: 'female', faceImg: 32, extraPhotos: 2, bio: 'Advogada que cozinha muito bem — mas hoje quero ser servida.' },
  { id: 'user_larissa', name: 'Larissa', age: 29, gender: 'female', faceImg: 44, extraPhotos: 3, bio: 'Produtora de eventos. Sempre tenho uma indicação de bar.' },
  { id: 'user_fernanda', name: 'Fernanda', age: 30, gender: 'female', faceImg: 49, extraPhotos: 2, bio: 'Bióloga. Adoro um terraço ao ar livre e um bom vinho.' },
];

function buildPhotos(profile: MockProfile): string[] {
  const extras = Array.from({ length: profile.extraPhotos }, (_, i) => lifestyle(`${profile.id}-${i + 1}`));
  return [face(profile.faceImg), ...extras];
}

export function buildMockUsers(now: Date = new Date()): User[] {
  return PROFILES.map((p, index) => ({
    id: p.id,
    name: p.name,
    age: p.age,
    gender: p.gender,
    bio: p.bio,
    phone: `1799000${String(index).padStart(4, '0')}`,
    phoneVerified: true,
    photos: buildPhotos(p),
    isMock: true,
    createdAt: new Date(now.getTime() - (30 + index) * 86_400_000).toISOString(),
  }));
}

export const MOCK_MEN_IDS = PROFILES.filter((p) => p.gender === 'male').map((p) => p.id);
export const MOCK_WOMEN_IDS = PROFILES.filter((p) => p.gender === 'female').map((p) => p.id);

/** Fotos de exemplo para testar o cadastro sem galeria (ferramenta de demonstração). */
export function samplePhotosFor(gender: Gender): string[] {
  const faceImg = gender === 'male' ? 57 : 20;
  return [face(faceImg), lifestyle(`sample-${gender}-1`), lifestyle(`sample-${gender}-2`)];
}
