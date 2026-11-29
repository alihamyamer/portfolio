import rawAbout from './about.json';
import { AboutDataSchema, type AboutData } from '@/lib/about-schema';

export const aboutData: AboutData = AboutDataSchema.parse(rawAbout);
