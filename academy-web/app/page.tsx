import App from '../src/App'
import { timotheus } from './api/_shared/timotheus'
import type { Metadata } from 'next'
import type { Language } from '../src/types/cms'
import { siteImages } from '../src/site-defaults'
import { cache } from 'react'

export const dynamic = 'force-dynamic'
type PageProps = { searchParams: Promise<{lang?:string;preview?:string;reset?:string}> }

// One API request per page view, shared by the page and its metadata.
const loadContent=cache(async(token:string|null)=>{
  try {
    const response=await timotheus(token?`academy/website/preview/${token}`:'academy/website/content');
    if(response.ok){const body=await response.json();return {content:body.data??null,unpublished:body.unpublished===true}}
  } catch { /* The site can show its supplied default copy while the API is temporarily unavailable. */ }
  return {content:null,unpublished:false};
})
const previewToken=(value:unknown)=>typeof value==='string'&&/^[a-f0-9]{64}$/.test(value)?value:null

export async function generateMetadata({searchParams}:PageProps):Promise<Metadata>{
  const params=await searchParams;
  const logo=siteImages((await loadContent(previewToken(params.preview))).content?.siteImages).logoImage;
  return {
    icons:{icon:[{url:logo}],shortcut:[logo],apple:[{url:logo}]},
    ...((params.preview||params.reset)?{robots:{index:false,follow:false},referrer:'no-referrer' as const}:{}),
  };
}

export default async function Page({searchParams}:PageProps) {
  const params=await searchParams;
  const language:Language=params.lang==='ar'||params.lang==='de'?params.lang:'en';
  const token=previewToken(params.preview);
  const preview=token!==null;
  const {content,unpublished}=await loadContent(token);
  if(params.preview&&!content)return <main className="academy-container academy-catalog"><h1>Preview expired or unavailable</h1><a href="/">Return to the Academy</a></main>;
  if(unpublished&&!preview)return <main className="academy-catalog"><div className="academy-container"><h1>{language==='ar'?'أكاديمية تيموثاوس':language==='de'?'Timotheus Akademie':'Timotheus Academy'}</h1><p>{language==='ar'?'الموقع قيد التحديث. يرجى العودة لاحقًا.':language==='de'?'Die Website wird aktualisiert. Bitte später erneut versuchen.':'The website is being updated. Please check back soon.'}</p></div></main>;
  return <App initialContent={content} initialLanguage={language} preview={preview} resetToken={typeof params.reset==='string'&&/^[a-f0-9]{64}$/.test(params.reset)?params.reset:undefined}/>
}
