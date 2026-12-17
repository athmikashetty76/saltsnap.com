import Link from 'next/link';
export function pageNumber(value?:string){return Math.min(10000,Math.max(1,parseInt(value||'1',10)||1));}
export default function ArchiveNav({path,page,pages}:{path:string;page:number;pages:number}){return pages>1?<nav className="archive-nav" aria-label="Pagination">{page>1?<Link href={`${path}?page=${page-1}`}>← Previous</Link>:<span/>}<span>Page {page} of {pages}</span>{page<pages?<Link href={`${path}?page=${page+1}`}>Next →</Link>:<span/>}</nav>:null;}
