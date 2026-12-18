import {notFound,permanentRedirect} from 'next/navigation';
import {getArticle} from '@/lib/wordpress';
import {articleHref} from '@/lib/editorial';
import {ArticleDetail,articleMetadata} from '@/components/ArticleDetail';
type Props={params:Promise<{slug:string}>};
export async function generateMetadata({params}:Props){return articleMetadata(await getArticle((await params).slug).catch(()=>null));}
export default async function Article({params}:Props){
 const {slug}=await params;
 const a=await getArticle(slug);if(!a)notFound();
 const canonical=articleHref(a);
 if(canonical!==`/articles/${encodeURIComponent(slug)}/`)permanentRedirect(canonical);
 return <ArticleDetail a={a}/>;
}
