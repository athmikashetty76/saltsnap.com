import type {MetadataRoute} from 'next';
import {getArticleSitemap,getBylineAuthors,authorHref} from '@/lib/wordpress';
import {siteUrl,publicCategories,categoryHref,articleHref} from '@/lib/editorial';
export const dynamic="force-dynamic";
export const revalidate=300;
export default async function sitemap():Promise<MetadataRoute.Sitemap>{const [articles,authors]=await Promise.all([getArticleSitemap(),getBylineAuthors().catch(()=>[])]);const categories=publicCategories.filter(c=>articles.some(a=>a.categories?.includes(c.id)));return [{url:siteUrl+'/'},{url:siteUrl+'/privacy-policy/'},{url:siteUrl+'/cookie-policy/'},{url:siteUrl+'/authors/'},{url:siteUrl+'/articles/'},...authors.flatMap(a=>{const href=authorHref(a);return href?[{url:siteUrl+href}]:[]}),{url:siteUrl+'/tags/'},...categories.map(c=>({url:siteUrl+categoryHref(c)})),...articles.map(a=>({url:siteUrl+articleHref({slug:a.slug,categories:a.categories?.map(id=>({id}))}),lastModified:new Date(a.modified)}))]}
