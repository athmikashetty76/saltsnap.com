'use client';
import {useState} from 'react';
/* eslint-disable @next/next/no-img-element -- CMS avatars have variable origins and may be missing. */
export function AuthorAvatar({src,name,size=64}:{src:string;name:string;size?:number}){
 const [failed,setFailed]=useState(false);
 return src&&!failed?<img className="author-avatar" src={src} alt={`Portrait of ${name}`} width={size} height={size} loading="lazy" onError={()=>setFailed(true)}/>:<span className="author-avatar avatar-fallback" style={{width:size,height:size}} aria-hidden="true">{name.split(/\s+/).slice(0,2).map(s=>s[0]?.toUpperCase()).join('')}</span>;
}
