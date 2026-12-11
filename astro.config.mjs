import { defineConfig } from 'astro/config';
if(process.env.SITE_ENV==='production'&&process.env.PREVIEW_BASE)throw new Error('Production SEO cannot be enabled on a preview base');
export default defineConfig({site:'https://www.mimicminds.com',base:process.env.PREVIEW_BASE || '/',output:'static',trailingSlash:'never',build:{format:process.env.SITE_ENV==='production'?'file':'directory'}});
