import 'server-only';
import { cache } from 'react';
import {editorialCategoryIds} from './editorial';
import { unstable_cache } from 'next/cache';
import snapshot from './wordpress-snapshot.json';
import permalinkSnapshot from './permalink-snapshot.json';
import {resolveWordPressUrl} from './cms-origin';

export type Term = { id: number; name: string; slug: string; taxonomy?: string };
type Media = { source_url: string; alt_text?: string; media_details?: { sizes?: Record<string, { source_url: string }> } };
export type BylineAuthor = { id:number; termId:number; name:string; slug:string; avatar:string; description:string; jobTitle:string };
type WPPost = { status?:string; sticky?:boolean; featured_media?:number; author?: number; tags?: number[]; comment_status?: string; yoast_head_json?: {title?:string;description?:string;og_image?:{url:string}[];og_title?:string;og_description?:string;twitter_title?:string;twitter_description?:string;robots?:{index?:string}}; link?: string; id: number; slug: string; date: string; modified: string; title: { rendered: string }; excerpt: { rendered: string }; content?: { rendered: string }; authors?: { display_name: string; term_id?:number; user_id?:number; slug?:string; avatar_url?:string; description?:string; job_title?:string }[]; _embedded?: { author?: { id?:number; name: string; slug?:string; description?:string; avatar_urls?:Record<string,string> }[]; 'wp:featuredmedia'?: Media[]; 'wp:term'?: Term[][] } };
export type Article = { sticky?:boolean; stale?:boolean; authors: BylineAuthor[]; authorId: number; authorNames:string[]; tags: Term[]; fullImage: string; seo?: WPPost["yoast_head_json"]; commentsOpen: boolean; link: string; id: number; slug: string; date: string; modified: string; title: string; excerpt: string; content: string; author: string; image: string; alt: string; categories: Term[]; minutes: number };
const base=resolveWordPressUrl();
export function plainText(s: string) { return s.replace(/<[^>]*>/g, ' ').replace(/&(#x[\da-f]+|#\d+|amp|quot|apos|nbsp|lt|gt|hellip|rsquo|lsquo|ndash|mdash|rdquo|ldquo);/gi, (all, key: string) => { if (key[0] === '#') { const n = key[1].toLowerCase() === 'x' ? parseInt(key.slice(2),16) : Number(key.slice(1)); return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : ''; } return ({amp:'&',quot:'"',apos:"'",nbsp:' ',lt:'<',gt:'>',hellip:'…',rsquo:'’',lsquo:'‘',ndash:'–',mdash:'—',rdquo:'”',ldquo:'“'} as Record<string,string>)[key.toLowerCase()] ?? all; }).replace(/\s+/g,' ').trim(); }
export function imageUrl(s?:string){if(!s)return '';try{const u=new URL(s,base);if(u.protocol!=='https:')return '';if(['saltsnap.com','www.saltsnap.com'].includes(u.hostname)&&u.pathname.startsWith('/wp-content/uploads/'))return new URL(u.pathname+u.search,base).href;return u.href;}catch{return '';}}
function normalize(p: WPPost): Article { const m = p._embedded?.['wp:featuredmedia']?.[0]; const content = p.content?.rendered || ''; const embedded=p._embedded?.author?.[0];const authorNames=p.authors?.map(a=>plainText(a.display_name)).filter(Boolean)||[];if(!authorNames.length)authorNames.push(plainText(embedded?.name||'Editorial Saltsnap'));const authorId=embedded?.id&&authorNames.length===1&&authorNames[0]===plainText(embedded.name)?embedded.id:(!p.authors?.length?p.author||0:0);const authors:BylineAuthor[]=(p.authors||[]).filter(x=>x.display_name&&plainText(x.display_name)).map(x=>({id:x.user_id||0,termId:x.term_id||0,name:plainText(x.display_name),slug:x.slug||"",avatar:imageUrl(x.avatar_url),description:plainText(x.description||""),jobTitle:plainText(x.job_title||"")}));if(!authors.length)authors.push({id:authorId,termId:0,name:authorNames[0],slug:embedded?.slug||"",avatar:imageUrl(embedded?.avatar_urls?.["96"]),description:plainText(embedded?.description||""),jobTitle:""});return { sticky:p.sticky===true,authors,authorId,authorNames, tags:(p._embedded?.['wp:term']||[]).flat().filter(t=>t.taxonomy==='post_tag'), fullImage:imageUrl(m?.source_url), seo:p.yoast_head_json, commentsOpen:p.comment_status==='open', link:imageUrl(p.link) || `${base}/?p=${p.id}`, id:p.id, slug:p.slug, date:p.date, modified:p.modified, title:plainText(p.title.rendered), excerpt:plainText(p.excerpt.rendered), content, author:authorNames.join(', '), image:imageUrl(m?.media_details?.sizes?.medium_large?.source_url || m?.source_url), alt:plainText(m?.alt_text || p.title.rendered), categories:(p._embedded?.['wp:term'] || []).flat().filter(t=>t.taxonomy==='category').map(t=>({...t,name:plainText(t.name)})).sort((a,b)=>Number(a.slug==='featured')-Number(b.slug==='featured')), minutes:Math.max(1,Math.ceil(plainText(content).split(/\s+/).length/220)) }; }
// A slow or unavailable CMS must not hold the public site open indefinitely.
const requestTimeout = 7000;
async function request(path: string, timeout=requestTimeout) {
  const start=Date.now();
  const endpoint=path.split('?')[0];
  try {
    const response=await fetch(`${base}/wp-json/wp/v2/${path}`, {next:{revalidate:300,tags:['wordpress']},signal:AbortSignal.timeout(timeout),headers:{Accept:'application/json'}});
    if (!response.ok || Date.now()-start>4000) console.warn('[WordPress]',endpoint,response.status,`${Date.now()-start}ms`);
    return response;
  } catch(error) {
    console.error('[WordPress]',endpoint,`${Date.now()-start}ms`,error instanceof Error?error.name:'request failed');
    throw error;
  }
}
class CMSResponseError extends Error {
  constructor(readonly status:number, resource:string){super(`WordPress ${resource}: ${status}`);}
}
function canUseFallback(error:unknown){return !(error instanceof CMSResponseError)||error.status===429||error.status>=500;}
type ArticleList={articles:Article[];pages:number;total:number;stale?:boolean};
const listFields='status,id,slug,date,modified,title,excerpt,content,author,authors,featured_media,comment_status,link,sticky,_links,_embedded';
const snapshotMaxAge=72*60*60*1000;
// Only use the bundled public editorial snapshot for the matching production CMS.
function snapshotPosts(): WPPost[] {
  if(base!=='https://articles.saltsnap.com' || Date.now()-Date.parse(snapshot.capturedAt)>snapshotMaxAge) return [];
  return (snapshot.posts as unknown as WPPost[]).filter(p=>!p.status||p.status==='publish');
}
const lastGood=new Map<string,{data:ArticleList;at:number}>();
const pendingLists=new Map<string,Promise<ArticleList>>();
let listRetryAt=0;
function fallbackList(category:string,limit:number,key:string):ArticleList|null {
  const previous=lastGood.get(key);
  if(previous && Date.now()-previous.at<snapshotMaxAge) return {...previous.data,pages:1,stale:true};
  const categories=category.split(',').filter(Boolean).map(Number);
  const articles=snapshotPosts().map(normalize).filter(a=>!categories.length||a.categories.some(c=>categories.includes(c.id))).slice(0,limit);
  return articles.length?{articles,pages:1,total:articles.length,stale:true}:null;
}
const loadArticles = unstable_cache(async (page:number=1, category:string='', search:string='', limit:number=12, extra:Record<string,string>={}) => { const q=new URLSearchParams({status:'publish',page:String(page),per_page:String(limit),_embed:'author,wp:featuredmedia,wp:term',_fields:listFields,orderby:'date',order:'desc'}); const allowed=editorialCategoryIds.split(',');const selected=category?category.split(',').filter((id:string)=>/^\d+$/.test(id)&&Number(id)>0):search||extra.author||extra.ppma_author||extra.tags||extra.all==='true'?[]:allowed;if(category&&!selected.length)return {articles:[] as Article[],pages:0,total:0};if(selected.length)q.set('categories',selected.join(',')); if(search)q.set('search',search);for(const [k,v] of Object.entries(extra))if(v&&['tags','author','ppma_author','sticky','exclude'].includes(k))q.set(k,v); const r=await request(`posts?${q}`); if(r.status===400 && page>1) { const error=await r.json(); if(error.code==='rest_post_invalid_page_number')return {articles:[] as Article[],pages:0,total:0}; } if(!r.ok)throw new CMSResponseError(r.status,'posts'); const posts: WPPost[]=await r.json(); if(!Array.isArray(posts))throw new Error('Invalid WordPress posts response'); return {articles:posts.filter(p=>!p.status||p.status==='publish').map(normalize),pages:Number(r.headers.get('X-WP-TotalPages')||1),total:Number(r.headers.get('X-WP-Total')||posts.length)}; },[base,'article-list-v6'],{revalidate:300,tags:['wordpress']});

// Coalesce simultaneous first-page loads and serve real cached stories during outages.
// Do not use a partial archive for search, pagination, author filters or invalid categories.
export const getArticles=cache(async(page=1,category='',search='',limit=12,extra:Record<string,string>={}):Promise<ArticleList>=>{
  const eligible=page===1&&!search&&!Object.keys(extra).length&&(!category||category.split(',').every(id=>editorialCategoryIds.split(',').includes(id)));
  if(!eligible)return loadArticles(page,category,search,limit,extra);
  const key=JSON.stringify([category,limit]);
  const fallback=()=>fallbackList(category,limit,key);
  if(Date.now()<listRetryAt){const cached=fallback();if(cached)return cached;}
  const existing=pendingLists.get(key);if(existing)return existing;
  const promise=(async()=>{
    try {
      const result=await loadArticles(page,category,search,limit,extra);
      lastGood.set(key,{data:result,at:Date.now()});
      if(lastGood.size>32){const oldest=lastGood.keys().next().value;if(oldest!==undefined)lastGood.delete(oldest);}
      listRetryAt=0;
      return result;
    }catch(error){
      if(!canUseFallback(error))throw error;
      listRetryAt=Date.now()+15000;
      const result=fallback();
      console.warn('[WordPress] editorial feed unavailable; cached stories:',Boolean(result));
      if(result)return result;
      throw error;
    }
  })();
  pendingLists.set(key,promise);
  try{return await promise;}finally{pendingLists.delete(key);}
});
const loadArticle = unstable_cache(async (slug:string) => { const r=await request(`posts?slug=${encodeURIComponent(slug)}&status=publish&_embed=1`); if(!r.ok)throw new CMSResponseError(r.status,'article'); const p:WPPost[]=await r.json();const post=p.find(post=>!post.status||post.status==='publish');if(!post)return null;if(post.featured_media&&!post._embedded?.['wp:featuredmedia']?.[0]?.source_url){try{const media=await request(`media/${post.featured_media}`,2500);if(media.ok)post._embedded={...post._embedded,'wp:featuredmedia':[await media.json() as Media]};}catch{/* Keep the article readable when a media request fails. */}}return normalize(post); },[base,'article-detail-v5'],{revalidate:300,tags:['wordpress']});
export const getArticle=cache(async(slug:string):Promise<Article|null>=>{
  try{return await loadArticle(slug);}catch(error){
    if(!canUseFallback(error))throw error;
    const cached=snapshotPosts().find(p=>p.slug===slug);
    if(cached)return {...normalize(cached),stale:true};
    throw error;
  }
});
export const getCategories = cache(unstable_cache(async () => { const out:Term[]=[];let pages=1;for(let page=1;page<=pages;page++){const r=await request(`categories?per_page=100&hide_empty=true&orderby=name&order=asc&page=${page}`);if(!r.ok)throw new Error(`WordPress categories: ${r.status}`);pages=Number(r.headers.get('X-WP-TotalPages')||1);out.push(...await r.json());}return out; },[base,'categories-v2'],{revalidate:300,tags:['wordpress']}));
const loadArticleSitemap = unstable_cache(async function getArticleSitemap() { const out:PermalinkEntry[]=[]; let pages=1; for(let p=1;p<=pages;p++){const r=await request(`posts?status=publish&per_page=100&page=${p}&_fields=id,slug,modified,categories,yoast_head_json.robots`);if(!r.ok)throw new Error(`WordPress sitemap: ${r.status}`);pages=Number(r.headers.get('X-WP-TotalPages')||1);out.push(...await r.json());}return out.filter(a=>a.yoast_head_json?.robots?.index!=='noindex'); },[base,'article-sitemap-v2'],{revalidate:300,tags:['wordpress']});
type PermalinkEntry={id:number;slug:string;modified:string;categories?:number[];yoast_head_json?:WPPost['yoast_head_json']};
function cachedPermalinks():PermalinkEntry[]{return base==='https://articles.saltsnap.com'&&Date.now()-Date.parse(permalinkSnapshot.capturedAt)<snapshotMaxAge?permalinkSnapshot.posts:[];}
export async function getArticleSitemap(){try{return await loadArticleSitemap();}catch(error){const cached=cachedPermalinks();if(!canUseFallback(error)||!cached.length)throw error;return cached.filter(a=>a.yoast_head_json?.robots?.index!=='noindex');}}
export function articleDate(date:string) { return new Intl.DateTimeFormat('en-IN',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(date)); }

export async function getPages(){const out:WPPost[]=[];let pages=1;for(let p=1;p<=pages;p++){const r=await request(`pages?per_page=100&page=${p}&_fields=id,slug,title,excerpt,modified`);if(!r.ok)throw new Error(`WordPress pages: ${r.status}`);pages=Number(r.headers.get('X-WP-TotalPages')||1);out.push(...await r.json());}return out;}
export const getPage=cache(async(slug:string)=>{const r=await request(`pages?slug=${encodeURIComponent(slug)}&_embed=1`);if(!r.ok)throw new Error(`WordPress page: ${r.status}`);const p:WPPost[]=await r.json();return p[0]?normalize(p[0]):null;});

export type Author={id:number;name:string;slug:string;description:string;avatar_urls?:Record<string,string>};
export type Comment={id:number;author_name:string;date:string;content:{rendered:string}};
export async function getCollection<T>(endpoint:string,page=1,limit=24){const q=new URLSearchParams({page:String(page),per_page:String(limit)});const r=await request(`${endpoint}${endpoint.includes('?')?'&':'?'}${q}`);if(r.status===400&&page>1){const e=await r.json();if(e.code==='rest_post_invalid_page_number'||e.code==='rest_invalid_param')return {items:[] as T[],pages:0};}if(!r.ok)throw new Error(`WordPress ${endpoint}: ${r.status}`);return {items:await r.json() as T[],pages:Number(r.headers.get('X-WP-TotalPages')||1)};}
export const getTags= (page=1)=>getCollection<Term>('tags?hide_empty=true&orderby=name',page);
export const getAuthors=(page=1)=>getCollection<Author>('users',page);
// PublishPress bylines may be guest authors, so build the directory from actual published bylines.
export const getBylineAuthors=unstable_cache(async()=>{
  const people=new Map<string,BylineAuthor>();
  let pages=1;
  for(let page=1;page<=pages;page++){
    const r=await request(`posts?status=publish&per_page=100&page=${page}&_embed=author&_fields=id,slug,status,date,modified,title,excerpt,authors,author,_links,_embedded`);
    if(!r.ok)throw new CMSResponseError(r.status,'author directory');
    pages=Number(r.headers.get('X-WP-TotalPages')||1);
    const posts:WPPost[]=await r.json();
    for(const post of posts.filter(p=>!p.status||p.status==='publish')){
      for(const person of normalize(post).authors){
        const href=authorHref(person);
        if(href&&!people.has(href))people.set(href,person);
      }
    }
  }
  return [...people.values()].sort((a,b)=>a.name.localeCompare(b.name));
},[base,'byline-directory-v1'],{revalidate:300,tags:['wordpress']});
export const getTag=cache(async(slug:string)=>(await getCollection<Term>(`tags?slug=${encodeURIComponent(slug)}`)).items[0]||null);
export const getAuthor=cache(async(id:number)=>{const r=await request(`users/${id}`);if(r.status===404)return null;if(!r.ok)throw new Error(`WordPress author: ${r.status}`);return await r.json() as Author;});
export const getComments=(id:number,page=1)=>getCollection<Comment>(`comments?post=${id}&orderby=date&order=asc`,page,20);
// Editorial control uses the CMS Featured category, not sticky posts.
// Resolve by slug so a staging CMS can use different numeric IDs.
const loadFeatured=unstable_cache(async():Promise<Article|null>=>{
  const r=await request('categories?slug=featured&hide_empty=false&_fields=id,slug');
  if(!r.ok)throw new CMSResponseError(r.status,'featured category');
  const terms:Term[]=await r.json();
  const term=terms.find(t=>t.slug==='featured'&&t.id>0);
  if(!term)return null;
  const data=await loadArticles(1,String(term.id),'',2);
  if(data.articles.length>1)console.warn('[WordPress] Multiple Featured posts; displaying the newest published post only.');
  return data.articles[0]||null;
},[base,'featured-category-v1'],{revalidate:300,tags:['wordpress']});
export const getFeatured=cache(loadFeatured);
export function selectLead(stories:Article[],featured:Article|null){
  const lead=featured||[...stories].sort((a,b)=>Date.parse(b.date)-Date.parse(a.date)||b.id-a.id)[0]||null;
  return {lead,remaining:lead?stories.filter(story=>story.id!==lead.id):stories};
}
export const getMedia=(page=1)=>getCollection<Media & {id:number;title:{rendered:string}}>('media?media_type=image',page,24);
export type MenuItem={id:number;title:{rendered:string};url:string;object?:string;object_id?:number;type?:string;menu_order?:number};
export const getMenus=()=>getCollection<{id:number;name:string}>('menus');
// Core menu endpoints may be private. Never expose credentials to fetch them.
export async function getPublicMenuLinks(){const id=process.env.WORDPRESS_MENU_ID;if(!id||!/^\d+$/.test(id))return [];try{const data=await getCollection<MenuItem>(`menu-items?menus=${id}`,1,100);return data.items.sort((a,b)=>(a.menu_order||0)-(b.menu_order||0)).flatMap(m=>{try{const u=new URL(m.url,base);if(u.protocol!=='https:'||!['saltsnap.com','www.saltsnap.com','articles.saltsnap.com','about.saltsnap.com'].includes(u.hostname)||u.username||u.password)return [];if(u.hostname==='articles.saltsnap.com'||u.hostname==='www.saltsnap.com')u.hostname='saltsnap.com';if(/^\/(wp-admin|wp-login|wp-json|wp-content)(?:[./]|$)/.test(u.pathname))return [];return [{id:m.id,label:plainText(m.title.rendered),href:u.href}];}catch{return [];}}).filter(m=>m.label);}catch{return [];}}


export function authorHref(a:BylineAuthor){return a.termId>0?`/authors/term-${a.termId}/`:a.id>0?`/authors/${a.id}/`:null;}

export const getArticleById=cache(async(id:number)=>{
 if(!Number.isSafeInteger(id)||id<1)return null;
 try{const r=await request(`posts/${id}?_fields=id,slug,status,categories`);
 if(r.status===404||r.status===403||r.status===401)return null;
 if(!r.ok)throw new CMSResponseError(r.status,'article permalink');
 const p:{slug:string;status:string;categories:number[]}=await r.json();
 return p.status==='publish'&&p.slug?{slug:p.slug,categories:(p.categories||[]).map(id=>({id}))}:null;
 }catch(error){if(!canUseFallback(error))throw error;const p=cachedPermalinks().find(p=>p.id===id);if(!p)throw error;return {slug:p.slug,categories:(p.categories||[]).map(id=>({id}))};}
});
