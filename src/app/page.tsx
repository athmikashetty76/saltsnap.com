import Link from 'next/link';
import type {Metadata} from 'next';
import {notFound,permanentRedirect} from 'next/navigation';
import {Suspense} from 'react';
import Loading from '@/components/StoryFeedLoading';
import ReelShelf from '@/components/ReelShelf';
import {getArticles,getFeatured,getArticleById,selectLead,type Article} from '@/lib/wordpress';
import {desks,publicCategories,categoryHref,articleHref,siteDescription,homeTitle,siteUrl} from '@/lib/editorial';
import {Story} from '@/components/Story';
import {FeaturedBanner} from '@/components/FeaturedBanner';
export const revalidate=300;
export async function generateMetadata({searchParams}:{searchParams:Promise<{category?:string;q?:string;page?:string;all?:string;p?:string}>}):Promise<Metadata>{const p=await searchParams;const category=typeof p.category==='string'&&desks.some(d=>String(d.id)===p.category)?p.category:'';const page=Math.min(10000,Math.max(1,parseInt(p.page||'1',10)||1));const search=typeof p.q==='string'?p.q.trim().slice(0,120):'';const query=new URLSearchParams();if(category)query.set('category',category);if(p.all==='1')query.set('all','1');if(page>1)query.set('page',String(page));if(search)query.set('q',search);const name=desks.find(c=>String(c.id)===category)?.name;const isHome=!query.size&&!p.p;const image={url:siteUrl+'/logo/social-preview.jpg',width:800,height:800,alt:'SaltSnap logo',type:'image/jpeg'};return {...(isHome?{description:siteDescription,openGraph:{type:'website',siteName:'SaltSnap',url:siteUrl+'/',title:homeTitle,description:siteDescription,images:[image]},twitter:{card:'summary',title:homeTitle,description:siteDescription,images:[image.url]}}:{}),title:search?`Search: ${search}`:name?`${name}${page>1?` — Page ${page}`:''}`:p.all==='1'?`All stories${page>1?` — Page ${page}`:''}`:page>1?`Latest stories — Page ${page}`:{absolute:homeTitle},alternates:{canonical:`/${query.size?'?'+query:''}`},robots:search?{index:false,follow:true}:undefined};}
export default async function Home({searchParams}:{searchParams:Promise<{category?:string;q?:string;page?:string;all?:string;p?:string}>}){
 const p=await searchParams;
 if(typeof p.p==='string'&&/^\d+$/.test(p.p)){
  const a=await getArticleById(Number(p.p));
  if(a)permanentRedirect(articleHref(a));
  // Unknown legacy post IDs are genuine missing resources.
  notFound();
 }
 const category=typeof p.category==='string'&&desks.some(d=>String(d.id)===p.category)?p.category:'';
 const desk=desks.find(d=>String(d.id)===category);
 const categoryName=desk?.name||'Category stories';
 const q=typeof p.q==='string'?p.q.trim().slice(0,120):'';
 const page=Math.min(10000,Math.max(1,Number.parseInt(p.page||'1',10)||1));
 const all=p.all==='1';
 const requested=publicCategories.find(c=>String(c.id)===p.category);
 if(requested){const query=new URLSearchParams();if(page>1)query.set('page',String(page));if(q)query.set('q',q);permanentRedirect(categoryHref(requested)+(query.size?'?'+query:''));}
 if(all&&!category&&!q)permanentRedirect(page>1?`/articles/?page=${page}`:'/articles/');
 const filtered=!!category||!!q||page>1||all;
 return <>
 {filtered&&<div className="editorial-section-head"><h1>{q?`Search: ${q}`:category?categoryName:all?'All stories':'Latest stories'}</h1></div>}
 <Suspense key={JSON.stringify([category,q,page,all])} fallback={<Loading/>}><StoryFeed category={category} q={q} page={page} filtered={filtered} all={all}/></Suspense>
 {!filtered&&<ReelShelf/>}
 </>;
}
async function StoryFeed({category,q,page,filtered,all}:{category:string;q:string;page:number;filtered:boolean;all:boolean}){
 const [data,featured]=await Promise.all([getArticles(page,category,q,11,all?{all:'true'}:{}).catch(()=>null),filtered?Promise.resolve(null):getFeatured().catch(()=>null)]);
 const {lead,remaining}=selectLead(data?.articles||[],featured);
 const stories=filtered?data?.articles||[]:remaining;
 const href=(n:number)=>{const s=new URLSearchParams();if(category)s.set('category',category);if(all)s.set('all','1');if(q)s.set('q',q);if(n>1)s.set('page',String(n));return `/${s.size?'?'+s:''}`};
 const pages=data?.pages||0;
 const numbers=Array.from(new Set([1,page-1,page,page+1,pages].filter(n=>n>=1&&n<=pages))).sort((a,b)=>a-b);
 return <>

 {!filtered&&<>{lead&&<FeaturedBanner article={lead} selected={!!featured}/>}<div className="editorial-section-head"><h1>Latest stories</h1><span className="edition-count">FRESH PERSPECTIVES</span></div></>}
 {data?.stale&&<p role="status" className="feed-notice">Showing recently published stories while we reconnect to the newsroom. <a href={href(page)}>Refresh ↗</a></p>}
 {!data&&!lead?<div className="empty">Stories are temporarily unavailable. <a href={href(page)}>Try again ↗</a></div>:(filtered?!stories.length:!lead)?<div className="empty editorial-empty"><span className="empty-mark" aria-hidden="true">✳</span><div><strong>{q?"No matching stories.":"The next story is in the making."}</strong>{!q&&<p>New articles coming soon.</p>}</div> {filtered&&<Link href="/articles/">All stories ↗</Link>}</div>:filtered?<div className="card-grid archive-grid">{stories.map(a=><Story key={a.id} a={a}/>)}</div>:<>

 {stories.length>0&&<div className="front-grid"><Story a={stories[0]} kind="lead" priority={false}/>{stories.length>1&&<aside className="briefs"><div className="section-label"><span className="label-main">THE READING LIST</span><span>THE LATEST / {String(Math.min(4,stories.length-1)).padStart(2,'0')}</span></div>{stories.slice(1,5).map((a,i)=><Story key={a.id} a={a} kind="brief" index={i}/>)}</aside>}</div>}
 {stories.length>5&&<section className="shelf discovery"><div className="shelf-heading"><div><div className="kicker">02 / DISCOVER</div><h2>More stories</h2></div><span>More from the edit ↘</span></div><div className="mixed-grid">{stories.slice(5,7).map(a=><Story key={a.id} a={a} kind="feature"/>)}{stories.slice(7).map(a=><Story key={a.id} a={a}/>)}</div></section>}
 <DeskSections stories={stories}/><div className="shelf"><Link href="/articles/">Explore all published stories ↗</Link></div>
 </>}

 {data&&pages>1&&<nav className="pagination numbered-pagination" aria-label="Pagination"><span>Page {page} of {pages}</span><div className="page-links">{page>1&&<Link href={href(page-1)} aria-label="Previous page">←</Link>}{numbers.map((n,i)=><span key={n}>{i>0&&n-numbers[i-1]>1&&<span className="page-ellipsis">…</span>}<Link href={href(n)} aria-current={n===page?'page':undefined}>{n}</Link></span>)}{page<pages&&<Link href={href(page+1)} aria-label="Next page">→</Link>}</div></nav>}

 </>;
}

// Reuse the homepage feed; do not fan out to five additional CMS requests per visitor.
function DeskSections({stories}:{stories:Article[]}) {
  const sections=desks.map(d=>({...d,articles:stories.filter(a=>a.categories.some(c=>c.id===d.id)).slice(0,4)})).filter(s=>s.articles.length);
  return <>{sections.map((s,i)=><section key={s.id} className="shelf desk-shelf"><div className="shelf-heading"><div><div className="kicker">THE DESKS / {String(i+1).padStart(2,'0')}</div><h2>{s.name}</h2></div><Link href={categoryHref(s)} prefetch={false}>Explore desk ↗</Link></div><div className={`desk-grid ${s.articles.length===1?"single-desk":""}`}><Story a={s.articles[0]} kind="feature"/>{s.articles.length>1&&<div className="desk-briefs">{s.articles.slice(1).map((a,j)=><Story key={a.id} a={a} kind="brief" index={j}/>)}</div>}</div></section>)}</>;
}
