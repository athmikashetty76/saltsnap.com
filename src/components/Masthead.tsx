'use client';
import Link from 'next/link';
import Image from 'next/image';
import {useRouter,useSearchParams,usePathname} from 'next/navigation';
import {useEffect,useState,useTransition} from 'react';
export default function Masthead({navigation}:{navigation:{id:number;name:string;slug:string}[]}){
 const router=useRouter();const params=useSearchParams();const pathname=usePathname();const active=navigation.find(d=>pathname===`/${d.slug}`||pathname.startsWith(`/${d.slug}/`))?.id;
 const [dark,setDark]=useState(false);
 const [pending,startTransition]=useTransition();
 const [query,setQuery]=useState(params.get('q')||'');
 useEffect(()=>{setQuery(params.get('q')||'');},[params]);
 useEffect(()=>{const saved=localStorage.getItem('saltsnap-theme');const value=saved?saved==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;setDark(value);document.documentElement.dataset.theme=value?'dark':'light';},[]);
 function toggle(){const value=!dark;setDark(value);document.documentElement.dataset.theme=value?'dark':'light';localStorage.setItem('saltsnap-theme',value?'dark':'light');}
 return <header className="mag-header"><div className="wrap mag-brand"><Link href="/" aria-label="Saltsnap home"><Image src="/logo/logo.webp" alt="Saltsnap" width={210} height={76} priority/></Link><span className="brand-phrase">Stay curious. <em>Think bigger.</em></span><div className="mag-actions"><form action="/" className="mag-search" role="search" aria-busy={pending} onSubmit={e=>{e.preventDefault();const q=String(new FormData(e.currentTarget).get('q')||'').trim();startTransition(()=>router.push(q?`/?q=${encodeURIComponent(q)}`:'/'));}}><input name="q" type="search" value={query} onChange={e=>setQuery(e.target.value)} aria-label="Search stories" placeholder="Search stories" autoComplete="off" maxLength={120}/>{query&&<button type="button" className="search-clear" aria-label="Clear search" onClick={()=>setQuery('')}>×</button>}<button type="submit" className="search-submit" aria-label="Search" disabled={pending}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg></button></form><button className="mag-theme" onClick={toggle} aria-label={dark?'Switch to light mode':'Switch to dark mode'}>{dark?'☀':'☾'}</button></div></div><div className="mag-nav-shell"><nav className="wrap mag-nav" aria-label="Editorial categories"><Link className="mag-edit" aria-current={pathname==='/'&&!active?'page':undefined} href="/" prefetch={false}>The Edit</Link>{navigation.map(d=><Link key={d.id} href={`/${d.slug}/`} prefetch={false} aria-current={active===d.id?'page':undefined}>{d.name}</Link>)}<a className="mag-about" href="https://about.saltsnap.com/">About us ↗</a></nav></div></header>
}
