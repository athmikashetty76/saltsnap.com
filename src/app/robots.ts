import type {MetadataRoute} from 'next';
import {siteUrl} from '@/lib/editorial';
// Public articles remain crawlable; do not expose administrative endpoints to crawlers.
export default function robots():MetadataRoute.Robots{return {rules:[{userAgent:'*',allow:'/',disallow:['/api/','/wp-admin/']},{userAgent:['Googlebot','Bingbot','OAI-SearchBot','ChatGPT-User','PerplexityBot','Claude-SearchBot'],allow:'/',disallow:['/api/','/wp-admin/']}],sitemap:siteUrl+'/sitemap.xml'}}
