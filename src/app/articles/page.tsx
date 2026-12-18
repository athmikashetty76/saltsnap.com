import type {Metadata} from 'next';
import Link from 'next/link';
import {getArticles} from '@/lib/wordpress';
import {Story} from '@/components/Story';
import ArchiveNav,{pageNumber} from '@/components/ArchiveNav';

type Props={searchParams:Promise<{page?:string}>};
export async function generateMetadata({searchParams}:Props):Promise<Metadata>{
 const page=pageNumber((await searchParams).page);
 return {title:page===1?'All stories':`All stories — Page ${page}`,alternates:{canonical:`/articles/${page>1?`?page=${page}`:''}`}};
}
export default async function Articles({searchParams}:Props){
 const page=pageNumber((await searchParams).page);
 const data=await getArticles(page,'','',11,{all:'true'}).catch(()=>null);
 return <>
 <div className="editorial-section-head"><h1>All stories</h1></div>
 {!data?<div className="empty">Stories are temporarily unavailable. <Link href={page>1?`/articles/?page=${page}`:'/articles/'}>Try again ↗</Link></div>:data.articles.length?<><div className="card-grid archive-grid">{data.articles.map(a=><Story key={a.id} a={a}/>)}</div><ArchiveNav path="/articles/" page={page} pages={data.pages}/></>:<div className="empty">No stories found. <Link href="/articles/">Back to all stories ↗</Link></div>}
 </>;
}
