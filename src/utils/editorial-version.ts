import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
// A changed shared stylesheet gets a new URL so existing visitors receive the fix.
export const editorialVersion=createHash('sha256').update(readFileSync('public/assets/editorial.css')).update(readFileSync('public/assets/content-typography.css')).update(readFileSync('public/assets/brand-system.css')).update(readFileSync('public/assets/typography.css')).update(readFileSync('public/assets/preview.css')).update(readFileSync('public/assets/polish.css')).update(readFileSync('public/assets/preview.js')).digest('hex').slice(0,10);
