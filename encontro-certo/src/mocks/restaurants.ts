import { PILOT_CITY } from '@/config';
import type { Restaurant } from '@/domain/types';

/**
 * Restaurantes do piloto em São José do Rio Preto (SP): casas de alto padrão
 * escolhidas para o lançamento. As fotos vêm dos perfis oficiais de cada casa
 * no Instagram e ficam embutidas no app (ver `features/restaurants/photos.ts`).
 * Em produção esta lista virá da API, com curadoria e parcerias.
 */

export const MOCK_RESTAURANTS: Restaurant[] = [
  {
    id: 'rest_cabana_argentina',
    name: 'Cabaña Argentina',
    cuisine: 'Parrilla argentina',
    neighborhood: 'Iguatemi Rio Preto',
    city: PILOT_CITY,
    address: 'Shopping Iguatemi Rio Preto, piso térreo',
    priceLevel: 4,
    description:
      'Parrilla portenha do grupo Pobre Juan: cortes argentinos, tapas e vinhos em um salão de madeira e luz quente.',
    photos: ['cabana-argentina/1', 'cabana-argentina/2', 'cabana-argentina/3', 'cabana-argentina/4', 'cabana-argentina/5'],
    instagram: 'cabanaargentina',
    icon: 'flame',
    coverColor: '#5A2E1B',
  },
  {
    id: 'rest_giardino',
    name: 'Giardino',
    cuisine: 'Bar e coquetelaria',
    neighborhood: 'Georgina Business',
    city: PILOT_CITY,
    address: 'Av. Anísio Haddad, 8001 · Georgina Business Park',
    priceLevel: 3,
    description:
      'Coquetéis autorais, chope gelado e pratos para dividir, em um bar intimista com balcão de mármore.',
    photos: ['giardino/1', 'giardino/2', 'giardino/3', 'giardino/4', 'giardino/5'],
    instagram: 'giardinoriopreto',
    icon: 'wine',
    coverColor: '#3D2A14',
  },
  {
    id: 'rest_salsa_rooftop',
    name: 'Salsa Rooftop',
    cuisine: 'Steakhouse',
    neighborhood: 'Duo JK Square',
    city: PILOT_CITY,
    address: 'Av. Pres. Juscelino Kubitschek de Oliveira · Duo JK Square',
    priceLevel: 4,
    description:
      'Steakhouse no alto do Duo JK: carnes nobres na parrilla, coquetelaria autoral e um terraço ao ar livre.',
    photos: ['salsa-rooftop/1', 'salsa-rooftop/2', 'salsa-rooftop/3', 'salsa-rooftop/4', 'salsa-rooftop/5'],
    instagram: 'salsarooftop',
    icon: 'restaurant',
    coverColor: '#1F3A2A',
  },
];
