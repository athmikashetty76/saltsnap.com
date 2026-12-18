import type {MetadataRoute} from 'next';
import {getArticleSitemap,getBylineAuthors,authorHref} from '@/lib/wordpress';
import {siteUrl,desks} from '@/lib/editorial';
export const dynamic="force-dynamic";
export const revalidate=300;
export default async function sitemap():Promise<MetadataRoute.Sitemap>{const [articles,authors]=await Promise.all([getArticleSitemap(),getBylineAuthors().catch(()=>[])]);const categories=desks;return [{url:siteUrl+'/'},{url:siteUrl+'/authors/'},{url:siteUrl+'/articles/'},...authors.flatMap(a=>{const href=authorHref(a);return href?[{url:siteUrl+href}]:[]}),{url:siteUrl+'/tags/'},...categories.map(c=>({url:`${siteUrl}/?category=${c.id}`})),...articles.map(a=>({url:`${siteUrl}/articles/${a.slug}/`,lastModified:new Date(a.modified)}))]}
