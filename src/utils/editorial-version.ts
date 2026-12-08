import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
// A changed shared stylesheet gets a new URL so existing visitors receive the fix.
export const editorialVersion=createHash('sha256').update(readFileSync('public/assets/editorial.css')).update(readFileSync('public/assets/content-typography.css')).digest('hex').slice(0,10);
