export {GET} from './sitemap.xml';
export function getStaticPaths(){return ['pages-sitemap','blog-posts-sitemap','blog-categories-sitemap','dynamic-solutions_p_758c79a9_6ed0_4efa_9e12_dc0002cc6d04_0_5000-sitemap','dynamic-avatar-services_p_4c426e3f_16a7_4c93_8fc0_4e8cd438cc50_0_5000-sitemap'].map(legacySitemap=>({params:{legacySitemap}}))}
