// Corporate editorial policies are shared; privacy and cookies have local pages.
export const aboutOrigin = 'https://about.saltsnap.com';
export const policyLinks = [
 ['Editorial Policy','editorial-policy'],
 ['Corrections Policy','corrections-policy'],
 ['Sponsored Content Policy','sponsored-content-policy'],
 ['Privacy Policy','privacy-policy'],
 ['Cookie Policy','cookie-policy'],
 ['Terms & Conditions','terms'],
] as const;
const shared:Record<string,string>={
 about:'about','about-us':'about',contact:'contact','contact-us':'contact',
 advertise:'advertise','advertise-with-us':'advertise',
 'editorial-policy':'editorial-policy','corrections-policy':'corrections-policy',
 'sponsored-content-policy':'sponsored-content-policy',
 terms:'terms','terms-and-conditions':'terms','terms-conditions':'terms',
};
export function sharedPageUrl(slug:string){if (slug==='privacy'||slug==='privacy-policy') return '/privacy-policy/'; if(slug==='cookie-policy') return '/cookie-policy/'; return Object.hasOwn(shared,slug)?`${aboutOrigin}/${shared[slug]}/`:null;}
