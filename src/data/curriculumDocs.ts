import { CURRICULUM_YHCT_DOCS } from './curriculumYhctDocs';
import { CURRICULUM_YHHD_DOCS } from './curriculumYhhdDocs';
import { CURRICULUM_USER_BOOKS_DOCS } from './curriculumUserBooksDocs';
import { StudyDocument } from '../types';

export const BUILTIN_DOCUMENTS: StudyDocument[] = [
  ...CURRICULUM_YHCT_DOCS,
  ...CURRICULUM_YHHD_DOCS,
  ...CURRICULUM_USER_BOOKS_DOCS,
];
