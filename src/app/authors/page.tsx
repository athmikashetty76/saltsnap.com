import Link from 'next/link';
import {getBylineAuthors,authorHref} from '@/lib/wordpress';
import {AuthorAvatar} from '@/components/AuthorAvatar';
import ArchiveNav,{pageNumber} from '@/components/ArchiveNav';
export const metadata={title:'Authors',alternates:{canonical:'/authors/'}};
export default async function Authors({searchParams}:{searchParams:Promise<{page?:string}>}){
 const page=pageNumber((await searchParams).page);
 const people=await getBylineAuthors().catch(()=>null);
 const items=people?.slice((page-1)*24,page*24)||[];
 return <section className="shelf"><h1>Our authors.</h1>{!people?<p>Authors temporarily unavailable.</p>:<><div className="author-list">{items.map(a=><Link key={authorHref(a)!} href={authorHref(a)!}><div className="author-profile"><AuthorAvatar key={a.avatar} src={a.avatar} name={a.name}/><div><h2>{a.name}</h2>{a.jobTitle&&<p>{a.jobTitle}</p>}<p>{a.description||'Published contributor at Saltsnap.'}</p></div></div></Link>)}</div><ArchiveNav path="/authors/" page={page} pages={Math.ceil(people.length/24)}/></>}</section>;
}
