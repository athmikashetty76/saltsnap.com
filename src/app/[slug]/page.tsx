import type {Metadata} from 'next';
import Link from 'next/link';
import {getArticle,getPage,getArticles} from '@/lib/wordpress';
import {categoryBySlug,categoryHref,articleHref,siteUrl,socialPreviewImage} from '@/lib/editorial';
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
 const title=`${category.name}${page>1?` — Page ${page}`:''}`;
 const descriptions:Record<string,string>={'business-startups':'Explore stories on business, startups, entrepreneurship and innovation.','founder-stories':'Meet the founders behind businesses, bold ideas and entrepreneurial journeys.','technology-ai':'Explore the latest stories on technology, artificial intelligence and innovation.','marketing-branding':'Explore stories on marketing, branding, creative strategy and campaigns.','real-estate':'Explore stories on real estate, property trends and the changing market.'};
 const description=descriptions[category.slug]||`Explore SaltSnap stories about ${category.name}.`;
 const canonical=categoryHref(category)+(page>1?`?page=${page}`:'');
 return {title,description,alternates:{canonical},robots:q?{index:false,follow:true}:undefined,openGraph:{type:'website',siteName:'SaltSnap',title:`${title} | SaltSnap`,description,url:siteUrl+canonical,images:[socialPreviewImage]},twitter:{card:'summary',title:`${title} | SaltSnap`,description,images:[socialPreviewImage.url]}};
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
