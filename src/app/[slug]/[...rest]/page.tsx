import {getArticle,getPage,getBylineAuthors,authorHref,getTag} from '@/lib/wordpress';
import {articleHref,categoryBySlug,categoryHref} from '@/lib/editorial';
import {ArticleDetail,articleMetadata} from '@/components/ArticleDetail';
import {notFound,permanentRedirect} from 'next/navigation';
type Props={params:Promise<{slug:string;rest:string[]}>};
function pathOf(url:string){try{return decodeURIComponent(new URL(url).pathname).replace(/\/+$/,'');}catch{return '';}}
export async function generateMetadata({params}:Props){
 const {slug,rest}=await params;
 if(categoryBySlug(slug)&&rest.length===1)return articleMetadata(await getArticle(rest[0]).catch(()=>null));
 return {};
}
export default async function LegacyNested({params}:Props){
 const {slug,rest}=await params;const path='/'+[slug,...rest].join('/');const last=rest.at(-1)||'';
 if(slug==='author'&&rest.length===1){const author=(await getBylineAuthors()).find(a=>a.slug===last);if(author&&authorHref(author))permanentRedirect(authorHref(author)!);notFound();}
 if(slug==='tag'&&rest.length===1){const tag=await getTag(last);if(tag)permanentRedirect(`/tags/${tag.slug}/`);notFound();}
 if(slug==='category'&&rest.length===1){const c=categoryBySlug(last);if(c)permanentRedirect(categoryHref(c));notFound();}
 const category=categoryBySlug(slug);
 const article=await getArticle(last);
 if(article){
  const canonical=articleHref(article);
  if(category&&rest.length===1&&article.categories.some(c=>c.id===category.id)){
   if(canonical!==path+'/')permanentRedirect(canonical);
   return <ArticleDetail a={article}/>;
  }
  if(pathOf(article.link)===path)permanentRedirect(canonical);
  if(category&&rest.length===1)notFound();
 }
 const page=await getPage(last);if(page&&pathOf(page.link)===path)permanentRedirect(`/pages/${page.slug}/`);
 notFound();
}
