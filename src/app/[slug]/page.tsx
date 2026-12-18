import type {Metadata} from 'next';
import Link from 'next/link';
import {getArticle,getPage,getArticles} from '@/lib/wordpress';
import {categoryBySlug,categoryHref,articleHref} from '@/lib/editorial';
import {sharedPageUrl} from '@/lib/policies';
import {Story} from '@/components/Story';
import {pageNumber} from '@/components/ArchiveNav';
import {notFound,permanentRedirect} from 'next/navigation';
type Props={params:Promise<{slug:string}>;searchParams:Promise<{page?:string;q?:string}>};
export async function generateMetadata({params,searchParams}:Props):Promise<Metadata>{
 const category=categoryBySlug((await params).slug);
 if(!category)return {};
 const p=await searchParams;const page=pageNumber(p.page);
 const q=typeof p.q==='string'?p.q.trim().slice(0,120):'';
 return {title:`${category.name}${page>1?` — Page ${page}`:''}`,description:`Explore Saltsnap stories about ${category.name}.`,alternates:{canonical:categoryHref(category)+(page>1?`?page=${page}`:'')},robots:q?{index:false,follow:true}:undefined};
}
export default async function Legacy({params,searchParams}:Props){
 const {slug}=await params;
 const category=categoryBySlug(slug);
 if(category){
  const p=await searchParams;const page=pageNumber(p.page);const q=typeof p.q==='string'?p.q.trim().slice(0,120):'';
  const data=await getArticles(page,String(category.id),q,11).catch(()=>null);
  const href=(n:number)=>{const params=new URLSearchParams();if(n>1)params.set('page',String(n));if(q)params.set('q',q);return categoryHref(category)+(params.size?'?'+params:'');};
  return <><div className="editorial-section-head"><h1>{category.name}</h1></div>{data?.stale&&<p role="status" className="feed-notice">Showing recently published stories while we reconnect to the newsroom.</p>}{!data?<div className="empty">Stories temporarily unavailable. <Link href={href(page)}>Try again ↗</Link></div>:data.articles.length?<><div className="card-grid archive-grid">{data.articles.map(a=><Story key={a.id} a={a}/>)}</div>{data.pages>1&&<nav className="archive-nav" aria-label="Pagination">{page>1?<Link href={href(page-1)}>← Previous</Link>:<span/>}<span>Page {page} of {data.pages}</span>{page<data.pages?<Link href={href(page+1)}>Next →</Link>:<span/>}</nav>}</>:<div className="empty editorial-empty">New articles coming soon. <Link href="/articles/">All stories ↗</Link></div>}</>;
 }
 const shared=sharedPageUrl(slug);if(shared)permanentRedirect(shared);
 const a=await getArticle(slug);if(a)permanentRedirect(articleHref(a));
 const p=await getPage(slug);if(p)permanentRedirect(`/pages/${p.slug}/`);
 notFound();
}
