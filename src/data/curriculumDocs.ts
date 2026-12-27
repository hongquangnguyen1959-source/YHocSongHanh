import { CURRICULUM_YHCT_DOCS } from './curriculumYhctDocs';
import { CURRICULUM_YHHD_DOCS } from './curriculumYhhdDocs';
import { StudyDocument } from '../types';

export const BUILTIN_DOCUMENTS: StudyDocument[] = [
  ...CURRICULUM_YHCT_DOCS,
  ...CURRICULUM_YHHD_DOCS,
];
