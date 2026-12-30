const chunk = 5 * 1024 * 1024
const fail = error => Response.json({error},{status:400})
export async function gif(request,bucket,params) {
  const action=params.get('action'), n=Number(params.get('part'))
  let key=params.get('key'), id=params.get('id')
  const size=Number(request.headers.get('content-length'))
  if(size>chunk || (action!=='part' && size>8192)) return fail('Phần tải lên quá lớn.')
  if(id && !/^uploads\/[a-f0-9]{32}\.gif$/.test(key)) return fail('Sai tên tệp.')
  let upload=id ? bucket.resumeMultipartUpload(key,id) : null
  if(action==='part'){
    if(!Number.isInteger(n) || n<1 || n>20 || (n===1)===Boolean(upload)) return fail('GIF tối đa 100 MB.')
    const bytes=await request.arrayBuffer()
    if(!bytes.byteLength || bytes.byteLength>chunk) return fail('Phần GIF không hợp lệ.')
    if(!upload){
      if(!/^GIF8[79]a$/.test(new TextDecoder().decode(bytes.slice(0,6)))) return fail('Sai định dạng GIF.')
      key='uploads/'+crypto.randomUUID().replaceAll('-','')+'.gif'
      upload=await bucket.createMultipartUpload(key,{httpMetadata:{contentType:'image/gif'}})
    }
    const part=await upload.uploadPart(n,bytes)
    return Response.json({key,id:upload.uploadId,part})
  }
  if(!upload) return fail('Thiếu phiên tải GIF.')
  if(action==='abort'){await upload.abort();return Response.json({ok:true})}
  const parts=await request.json().catch(()=>null)
  if(action!=='finish'||!Array.isArray(parts)||!parts.length||parts.length>20||parts.some((p,i)=>p?.partNumber!==i+1||typeof p.etag!=='string')) return fail('GIF chưa tải đủ.')
  await upload.complete(parts)
  return Response.json({src:'/'+key})
}
