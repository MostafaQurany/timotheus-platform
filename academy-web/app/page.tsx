import App from '../src/App'
import { timotheus } from './api/_shared/timotheus'
import type { Metadata } from 'next'
import type { Language } from '../src/types/cms'

export const dynamic = 'force-dynamic'
type PageProps = { searchParams: Promise<{lang?:string;preview?:string;reset?:string}> }

export async function generateMetadata({searchParams}:PageProps):Promise<Metadata>{
  return ((await searchParams).preview || (await searchParams).reset) ? {robots:{index:false,follow:false},referrer:'no-referrer'} : {};
}

export default async function Page({searchParams}:PageProps) {
  const params=await searchParams;
  const language:Language=params.lang==='ar'||params.lang==='de'?params.lang:'en';
  let content=null;
  let unpublished=false;
  const preview=typeof params.preview==='string'&&/^[a-f0-9]{64}$/.test(params.preview);
  try {
    const response=await timotheus(preview?`academy/website/preview/${params.preview}`:'academy/website/content');
    if(response.ok){const body=await response.json();content=body.data??null;unpublished=body.unpublished===true}
  } catch { /* The site can show its supplied default copy while the API is temporarily unavailable. */ }
  if(params.preview&&!content)return <main className="academy-container academy-catalog"><h1>Preview expired or unavailable</h1><a href="/">Return to the Academy</a></main>;
  if(unpublished&&!preview)return <main className="academy-catalog"><div className="academy-container"><h1>{language==='ar'?'أكاديمية تيموثاوس':language==='de'?'Timotheus Akademie':'Timotheus Academy'}</h1><p>{language==='ar'?'الموقع قيد التحديث. يرجى العودة لاحقًا.':language==='de'?'Die Website wird aktualisiert. Bitte später erneut versuchen.':'The website is being updated. Please check back soon.'}</p></div></main>;
  return <App initialContent={content} initialLanguage={language} preview={preview} resetToken={typeof params.reset==='string'&&/^[a-f0-9]{64}$/.test(params.reset)?params.reset:undefined}/>
}
