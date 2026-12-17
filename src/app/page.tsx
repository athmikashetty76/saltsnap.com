import Link from 'next/link';
import type {Metadata} from 'next';
import {Suspense} from 'react';
import ReelShelf from '@/components/ReelShelf';
import {getArticles,getFeatured} from '@/lib/wordpress';
import {desks} from '@/lib/editorial';
import {Story} from '@/components/Story';
export const revalidate=300;
export async function generateMetadata({searchParams}:{searchParams:Promise<{category?:string;q?:string;page?:string}>}):Promise<Metadata>{const p=await searchParams;const category=typeof p.category==='string'&&desks.some(d=>String(d.id)===p.category)?p.category:'';const page=Math.min(10000,Math.max(1,parseInt(p.page||'1',10)||1));const search=typeof p.q==='string'?p.q.trim().slice(0,120):'';const query=new URLSearchParams();if(category)query.set('category',category);if(page>1)query.set('page',String(page));if(search)query.set('q',search);const name=desks.find(c=>String(c.id)===category)?.name;return {title:search?`Search: ${search}`:name?`${name}${page>1?` — Page ${page}`:''}`:page>1?`Latest stories — Page ${page}`:undefined,alternates:{canonical:`/${query.size?'?'+query:''}`},robots:search?{index:false,follow:true}:undefined};}
export default async function Home({searchParams}:{searchParams:Promise<{category?:string;q?:string;page?:string}>}){
 const p=await searchParams;
 const category=typeof p.category==='string'&&desks.some(d=>String(d.id)===p.category)?p.category:'';
 const desk=desks.find(d=>String(d.id)===category);
 const categoryName=desk?.name||'Category stories';
 const q=typeof p.q==='string'?p.q.trim().slice(0,120):'';
 const page=Math.min(10000,Math.max(1,Number.parseInt(p.page||'1',10)||1));
 const filtered=!!category||!!q||page>1;
 const data=await getArticles(page,category,q,11).catch(()=>null);
 const stories=data?.articles||[];
 const href=(n:number)=>{const s=new URLSearchParams();if(category)s.set('category',category);if(q)s.set('q',q);if(n>1)s.set('page',String(n));return `/${s.size?'?'+s:''}`};
 const pages=data?.pages||0;
 const numbers=Array.from(new Set([1,page-1,page,page+1,pages].filter(n=>n>=1&&n<=pages))).sort((a,b)=>a-b);
 return <>
 <div className="editorial-section-head"><h1>{q?`Search: ${q}`:category?categoryName:'Latest stories'}</h1>{!filtered&&<span className="edition-count">FRESH PERSPECTIVES</span>}</div>
 {!data?<div className="empty">Stories are temporarily unavailable. <Link href="/">Try again ↗</Link></div>:!stories.length?<div className="empty editorial-empty"><span className="empty-mark" aria-hidden="true">✳</span><div><strong>{q?"No matching stories.":"The next story is in the making."}</strong>{!q&&<p>New articles coming soon.</p>}</div> {filtered&&<Link href="/">All stories ↗</Link>}</div>:filtered?<div className="card-grid archive-grid">{stories.map(a=><Story key={a.id} a={a}/>)}</div>:<>

 <div className="front-grid"><Story a={stories[0]} kind="lead"/>{stories.length>1&&<aside className="briefs"><div className="section-label"><span className="label-main">THE READING LIST</span><span>THE LATEST / {String(Math.min(4,stories.length-1)).padStart(2,'0')}</span></div>{stories.slice(1,5).map((a,i)=><Story key={a.id} a={a} kind="brief" index={i}/>)}</aside>}</div>
 {stories.length>5&&<section className="shelf discovery"><div className="shelf-heading"><div><div className="kicker">02 / DISCOVER</div><h2>More stories</h2></div><span>More from the edit ↘</span></div><div className="mixed-grid">{stories.slice(5,7).map(a=><Story key={a.id} a={a} kind="feature"/>)}{stories.slice(7).map(a=><Story key={a.id} a={a}/>)}</div></section>}
 <Suspense fallback={null}><Featured/><DeskSections/></Suspense>
 </>}

 {data&&pages>1&&<nav className="pagination numbered-pagination" aria-label="Pagination"><span>Page {page} of {pages}</span><div className="page-links">{page>1&&<Link href={href(page-1)} aria-label="Previous page">←</Link>}{numbers.map((n,i)=><span key={n}>{i>0&&n-numbers[i-1]>1&&<span className="page-ellipsis">…</span>}<Link href={href(n)} aria-current={n===page?'page':undefined}>{n}</Link></span>)}{page<pages&&<Link href={href(page+1)} aria-label="Next page">→</Link>}</div></nav>}
 {!filtered&&<ReelShelf/>}
 </>;
}

async function DeskSections(){const selected=desks;const sections=await Promise.all(selected.map(async d=>({...d,result:await getArticles(1,String(d.id),'',4).catch(()=>null)})));return <>
 {sections.filter(s=>s.result?.articles.length).map((s,i)=><section key={s.id} className="shelf desk-shelf"><div className="shelf-heading"><div><div className="kicker">THE DESKS / {String(i+1).padStart(2,'0')}</div><h2>{s.name}</h2></div><Link href={`/?category=${s.id}`}>Explore desk ↗</Link></div>{!s.result?<p>Stories temporarily unavailable.</p>:!s.result.articles.length?<p>No published stories in this category yet.</p>:<div className={`desk-grid ${s.result.articles.length===1?"single-desk":""}`}><Story a={s.result.articles[0]} kind="feature"/>{s.result.articles.length>1&&<div className="desk-briefs">{s.result.articles.slice(1).map((a,j)=><Story key={a.id} a={a} kind="brief" index={j}/>)}</div>}</div>}</section>)}
</>;}

async function Featured(){const d=await getFeatured().catch(()=>null);return d?.articles.length?<section className="shelf"><h2>Editor&apos;s picks.</h2><div className="card-grid">{d.articles.map(a=><Story key={a.id} a={a}/>)}</div></section>:null;}
