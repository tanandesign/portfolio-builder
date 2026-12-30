const chunkSize = 5 * 1024 * 1024;
export async function uploadGif(file: File): Promise<string> {
  if (file.size > 100 * 1024 * 1024) throw Error("GIF tối đa 100 MB.");
  const parts: {partNumber:number; etag:string}[] = [];
  let key = "", id = "";
  async function send(action: string, body: BodyInit) {
    const query = new URLSearchParams({action,key,id,part:String(parts.length+1)});
    const res = await fetch("/builder/gif?" + query, {method:"POST",body});
    const data = await res.json().catch(()=>null);
    if(!res.ok || !data) throw Error(data?.error || "Không tải được GIF. Vui lòng thử lại.");
    return data;
  }
  try {
    for(let start=0; start<file.size; start+=chunkSize) {
      const data=await send("part",file.slice(start,start+chunkSize));
      key=data.key;
      id=data.id;
      parts.push(data.part);
    }
    return (await send("finish",JSON.stringify(parts))).src;
  } catch(error) {
    if(id) await send("abort","").catch(()=>null);
    throw error;
  }
}
