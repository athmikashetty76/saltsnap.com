// The editorial frontend and WordPress CMS must be separate origins.
export const DEFAULT_WORDPRESS_URL='https://articles.saltsnap.com';
export function resolveWordPressUrl(configured=process.env.WORDPRESS_URL,publicSite=process.env.NEXT_PUBLIC_SITE_URL):string {
  if(!configured)return DEFAULT_WORDPRESS_URL;
  try {
    const url=new URL(configured.trim());
    const frontendHosts=new Set(['saltsnap.com','www.saltsnap.com']);
    if(publicSite){try{frontendHosts.add(new URL(publicSite).hostname.toLowerCase());}catch{/* Use the known production hosts. */}}
    if(frontendHosts.has(url.hostname.toLowerCase())||url.username||url.password||!['http:','https:'].includes(url.protocol)||url.search||url.hash)return DEFAULT_WORDPRESS_URL;
    return url.href.replace(/\/+$/,'');
  }catch{return DEFAULT_WORDPRESS_URL;}
}
