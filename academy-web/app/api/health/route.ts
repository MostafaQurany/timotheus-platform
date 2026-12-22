import { NextResponse } from 'next/server'
import { timotheus } from '../_shared/timotheus'
export const dynamic='force-dynamic'
export async function GET(){
  try{const result=await timotheus('academy/website/shared-content',{signal:AbortSignal.timeout(3000)});if(result.ok)return NextResponse.json({status:'ok'})}catch{}
  return NextResponse.json({status:'unavailable'},{status:503})
}
