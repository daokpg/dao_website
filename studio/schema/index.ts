import { evening } from './evening';
import { faq } from './faq';
import { home } from './home';
import { reserve } from './reserve';
import { settings } from './settings';
import { story } from './story';

/** Each of these is one fixed document: its id is its type's name (sanity.config.ts keeps it single). */
export const pages = [home, story, evening, reserve, faq];
export const schemaTypes = [...pages, settings];
