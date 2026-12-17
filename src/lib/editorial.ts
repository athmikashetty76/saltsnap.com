export const desks = [{id:212,name:'Business & Startups'},{id:213,name:'Founder Stories'},{id:215,name:'Technology & AI'},{id:214,name:'Marketing & Branding'},{id:217,name:'Real Estate'}];
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://saltsnap.com').replace(/\/$/,'');

export const editorialCategoryIds = desks.map(d=>d.id).join(',');
export function resolveDesks(){return desks;}
