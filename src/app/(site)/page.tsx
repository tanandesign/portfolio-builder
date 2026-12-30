"use client";
import { useEffect,useState } from "react";
import { V2Shell } from "@/components/v2/V2Shell";
import { V2Home } from "@/components/v2/V2Home";
import { V2Case } from "@/components/v2/V2Case";
import { setSite } from "@/lib/live-store";
import { isLanguage } from "@/lib/languages";
import type { Site } from "@/lib/site";
export default function Page(){
  const [site,ready]=useState<Site>();
  const [error,fail]=useState("");
  useEffect(()=>{
    fetch("/api/site",{cache:"no-store"}).then(r=>{
      if(!r.ok) throw Error();
      return r.json();
    }).then(data=>{setSite(data);ready(data)}).catch(()=>fail("Không tải được trang. Hãy thử lại."));
  },[]);
  if(!site) return <p role="status">{error}</p>;
  const parts=location.pathname.split("/").filter(Boolean);
  const language=isLanguage(parts[0]) ? parts.shift() as typeof site.defaultLanguage : site.defaultLanguage;
  const content=site.languages[language];
  const slug=parts[1];
  const project=content?.work.projects.find(p=>p.slug===slug);
  if(!content || (parts.length && !(parts.length===2 && parts[0]==="work" && project))) return <a href="/">404 — Trang chủ</a>;
  document.title=[project?.title,content.name,project ? null : content.role].filter(Boolean).join(" — ");
  return <V2Shell language={language}>{project ? <V2Case language={language} slug={slug}/> : <V2Home language={language}/>}</V2Shell>;
}
