export const desks = [{id:212,name:'Business & Startups',slug:'business-startups'},{id:213,name:'Founder Stories',slug:'founder-stories'},{id:215,name:'Technology & AI',slug:'technology-ai'},{id:214,name:'Marketing & Branding',slug:'marketing-branding'},{id:217,name:'Real Estate',slug:'real-estate'}];
export const historicalDesks = [{id:118,name:'Entertainment',slug:'entertainment'},{id:5,name:'Food',slug:'food'},{id:2,name:'Lifestyle',slug:'lifestyle'},{id:117,name:'Travel',slug:'travel'},{id:216,name:'Food & Hospitality',slug:'food-hospitality'},{id:1,name:'Blog',slug:'blog'}];
export const publicCategories=[...desks,...historicalDesks];
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://saltsnap.com').replace(/\/$/,'');
export const siteDescription = 'Fresh perspectives on business, startups, founders, technology and AI, marketing, branding and real estate.';
export const homeTitle = 'SaltSnap — Business, Innovation & Ideas';
export const socialPreviewImage = {url:siteUrl+'/logo/social-preview.jpg',width:800,height:800,alt:'SaltSnap logo',type:'image/jpeg'};
export const editorialCategoryIds = desks.map(d=>d.id).join(',');
export function resolveDesks(){return desks;}
export function categoryBySlug(slug:string){return publicCategories.find(c=>c.slug===slug);}
export function categoryHref(category:{slug:string}){return `/${category.slug}/`;}
export function articleHref(article:{slug:string;categories?:ReadonlyArray<{id:number}>}){
 const category=publicCategories.find(c=>article.categories?.some(t=>t.id===c.id));
 return `/${category?.slug||'articles'}/${encodeURIComponent(article.slug)}/`;
}

// Keep links embedded in migrated WordPress content on the public frontend.
export function publicContentHref(raw?:string){
 if(!raw)return raw;
 try{
  const u=new URL(raw);
  if(!['http:','https:'].includes(u.protocol)||!['articles.saltsnap.com','saltsnap.com','www.saltsnap.com'].includes(u.hostname)||u.username||u.password)return raw;
  if(/^\/(?:wp-content|wp-admin|wp-json|wp-login\.php|feed)(?:[/.]|$)/.test(u.pathname))return raw;
  const category=u.pathname.match(/^\/category\/([^/]+)\/?$/);
  const match=category&&categoryBySlug(category[1]);
  return (match?categoryHref(match):u.pathname)+u.search+u.hash;
 }catch{return raw;}
}
