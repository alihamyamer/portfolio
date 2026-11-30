import rawWriting from './writing.json';
import { WritingDataSchema, type WritingData } from '@/lib/writing-schema';

export const writingSnapshot: WritingData = WritingDataSchema.parse(rawWriting);
