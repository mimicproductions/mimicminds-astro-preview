import {readFileSync} from 'node:fs';
// Keep each page's measured reference in its own HTML, without a network request.
export const loadLiveTypography=(file:string)=>readFileSync(`src/data/live-typography/${file}`,'utf8').replace(/</g,'\\u003c');
