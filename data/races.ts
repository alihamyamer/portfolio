import rawRaces from './races.json';
import {
  RacesDataSchema,
  type Race,
  type RacesData,
} from '@/lib/races-schema';

export type { Race, RacesData };

export const racesData: RacesData = RacesDataSchema.parse(rawRaces);
export const races: Race[] = racesData.races;
