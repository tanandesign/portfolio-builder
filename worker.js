import {gif} from "./gif"
import seed from './content/site.json'
import {cleanSite} from './src/lib/site-store'
import home from './out/index.html'
import builder from './out/builder/index.html'
const json = (body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}})
const fail=(error,status=400)=>json({error},status)
const html=body=>new Response(body,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}})
const key='portfolio/site.json'
export default {
 async fetch(request,env){
  const url=new URL(request.url)
  const path=url.pathname.replace(/\/$/,'')
  const bucket=env.BUCKET
  const post=request.method==='POST'
  if(post && request.headers.get('origin')!==url.origin) return fail('Sai nguồn yêu cầu.',403)
  if(path==='/api/site'){
   const obj=await bucket.get(key)
   const latest=obj?await obj.json():seed
   if(!post) return json(latest)
   if(!request.headers.get('content-type')?.startsWith('application/json')||Number(request.headers.get('content-length'))>1500000) return fail('Nội dung quá lớn.',413)
   const input=await request.json().catch(()=>null)
   if(!input || JSON.stringify(input).length>1500000) return fail('Dữ liệu không hợp lệ.')
   const conflict=()=>fail('Người khác vừa lưu thay đổi. Hãy tải lại trang trước khi sửa tiếp.',409)
   if(input.updatedAt!==latest.updatedAt) return conflict()
   const site=cleanSite(input)
   if(!site.languages[site.defaultLanguage]) return fail('Thiếu ngôn ngữ chính.')
   for(const c of Object.values(site.languages)){
    if(!c.name||!c.wordmark||c.work.projects.some(p=>!p.title)) return fail('Hãy điền tên, chữ lớn và tên từng dự án.')
   }
   site.updatedAt=new Date().toISOString()
   const onlyIf=obj?{etagMatches:obj.etag}:{etagDoesNotMatch:'*'}
   if(!await bucket.put(key,JSON.stringify(site),{onlyIf})) return conflict()
   return json({site})
  }
  if(path==="/builder/gif" && post) return gif(request,bucket,url.searchParams)
  if(path==='/builder/upload' && post){
   if(Number(request.headers.get('content-length'))>12584000) return fail('Ảnh tối đa 12 MB.',413)
   const file=(await request.formData()).get('file')
   if(!file || !file.size || file.size>12582912) return fail('Chọn ảnh tối đa 12 MB.')
   const bytes=await file.arrayBuffer()
   const h=Array.from(new Uint8Array(bytes,0,Math.min(12,bytes.byteLength)),x=>x.toString(16).padStart(2,'0')).join('')
   const ext=h.startsWith('ffd8ff')?'jpeg':h.startsWith('89504e470d0a1a0a')?'png':h.startsWith('47494638')?'gif':/^52494646.{8}57454250/.test(h)?'webp':/^.{8}66747970617669(66|73)/.test(h)?'avif':null
   if(!ext) return fail('Chọn ảnh JPG, PNG, WebP, GIF hoặc AVIF.',415)
   const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('')
   const name='uploads/'+hash+'.'+ext
   await bucket.put(name,bytes,{httpMetadata:{contentType:'image/'+ext}})
   return json({src:'/'+name})
  }
  if(/^\/uploads\/[a-f0-9]{32,64}\.(jpeg|png|gif|webp|avif)$/.test(path)){
   const image=await bucket.get(path.slice(1))
   if(!image) return fail('Không tìm thấy ảnh.',404)
   return new Response(image.body,{headers:{'Content-Type':image.httpMetadata.contentType,'X-Content-Type-Options':'nosniff','Cache-Control':'public,max-age=31536000,immutable'}})
  }
  if(path==='/builder') return html(builder)
  if(/^(\/[a-z]{2})?(\/work\/[a-z0-9-]+)?$/.test(path)) return html(home)
  return env.ASSETS?env.ASSETS.fetch(request):new Response('Not found',{status:404})
 }
}
