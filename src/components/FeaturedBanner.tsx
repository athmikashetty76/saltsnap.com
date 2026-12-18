import Link from 'next/link';
import {articleHref} from '@/lib/editorial';
import {StoryImage} from '@/components/Story';
import type {Article} from '@/lib/wordpress';

export function FeaturedBanner({article,selected}:{article:Article;selected:boolean}){
 const href=articleHref(article);
 const category=article.categories.find(c=>c.slug!=='featured')?.name;
 return <section className="featured-banner" aria-labelledby="featured-title">
   <div className="featured-banner-media">
     <StoryImage a={{...article,image:article.fullImage||article.image}} priority/>
   </div>
   <div className="featured-banner-copy">
     <span className="featured-banner-label">{selected?'★ Featured story':'Latest story'}</span>
     {category&&<div className="featured-banner-category">{category}</div>}
     <h2 id="featured-title"><Link href={href} prefetch={false}>{article.title}</Link></h2>
     {article.excerpt&&<p>{article.excerpt}</p>}
     <Link className="featured-banner-cta" href={href} prefetch={false}>Read the full story <span aria-hidden="true">→</span></Link>
   </div>
 </section>;
}
