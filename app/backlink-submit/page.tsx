"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { BACKLINK_GROUPS, BACKLINK_TYPES, countWords } from "@/lib/backlink-types";
import "./submit.css";

export default function BacklinkSubmitPage() {
  const [token,setToken]=useState(""); const [source,setSource]=useState(""); const [target,setTarget]=useState(""); const [anchor,setAnchor]=useState("");
  const [typeId,setTypeId]=useState(BACKLINK_TYPES[0].id); const [content,setContent]=useState(""); const [htmlMode,setHtmlMode]=useState(false);
  const [attachment,setAttachment]=useState<File|null>(null); const [externalMediaUrl,setExternalMediaUrl]=useState(""); const [privacyConsent,setPrivacyConsent]=useState(false);
  const [typeSearch,setTypeSearch]=useState(""); const [busy,setBusy]=useState(false); const [message,setMessage]=useState(""); const [error,setError]=useState("");
  const editorRef=useRef<HTMLDivElement>(null);
  const selectedType=useMemo(()=>BACKLINK_TYPES.find(x=>x.id===typeId)||BACKLINK_TYPES[0],[typeId]);
  const visibleGroups=BACKLINK_GROUPS.map(group=>({...group,types:BACKLINK_TYPES.filter(x=>x.group===group.id&&x.label.toLowerCase().includes(typeSearch.toLowerCase()))})).filter(x=>x.types.length);
  const plainText=content.replace(/<[^>]*>/g," ").replace(/&nbsp;/g," ");
  const words=countWords(plainText);
  const needsFile=/PDF|PPT|DOC|Image|Infographic|Video|Audio|Document Sharing/i.test(selectedType.label);
  const accept=/PDF/i.test(selectedType.label)?".pdf,application/pdf":/PPT/i.test(selectedType.label)?".ppt,.pptx,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation":/DOC/i.test(selectedType.label)?".doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document":/Image|Infographic/i.test(selectedType.label)?"image/png,image/jpeg,image/webp":/Video/i.test(selectedType.label)?"video/*":/Audio/i.test(selectedType.label)?"audio/*":".pdf,.ppt,.pptx,.doc,.docx,image/png,image/jpeg,image/webp";

  useEffect(()=>{const client=getSupabaseBrowserClient();if(!client)return;void client.auth.getSession().then(({data})=>setToken(data.session?.access_token||""));const {data}=client.auth.onAuthStateChange((_e,s)=>setToken(s?.access_token||""));return()=>data.subscription.unsubscribe();},[]);

  async function compressImage(file:File):Promise<File>{
    const bitmap=await createImageBitmap(file);
    try{const canvas=document.createElement("canvas");const scale=Math.min(1,1200/Math.max(bitmap.width,bitmap.height));canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));const ctx=canvas.getContext("2d");if(!ctx)throw new Error("Image compression is unavailable.");ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);let blob:Blob|null=null;for(let q=0.84;q>=0.25;q-=0.08){blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/webp",q));if(blob&&blob.size<=300*1024)break;}if(!blob||blob.size>300*1024)throw new Error("Image could not be compressed below 300 KB.");return new File([blob],file.name.replace(/\.[^.]+$/,"")+".webp",{type:"image/webp"});}finally{bitmap.close();}
  }
  function format(command:string,value?:string){editorRef.current?.focus();document.execCommand(command,false,value);setContent(editorRef.current?.innerHTML||"");}
  async function submit(event:React.FormEvent){
    event.preventDefault();if(!token){setError("Please sign in first.");return;}if(!privacyConsent){setError("Please confirm the submission and privacy notice before continuing.");return;}
    if(words>selectedType.maxWords){setError("This type allows up to "+selectedType.maxWords+" words.");return;}
    if(selectedType.contentRequired&&!content.trim()){setError("Please add the "+selectedType.contentLabel.toLowerCase()+".");return;}
    if(needsFile&&!attachment&&!externalMediaUrl.trim()){setError("Upload the requested file or provide a public file URL.");return;}
    if(attachment&&attachment.size>300*1024&&!attachment.type.startsWith("image/")){setError("Documents and PDFs must be 300 KB or smaller. Please compress them before upload to protect the small server.");return;}
    if(externalMediaUrl&&!/^https?:\/\//i.test(externalMediaUrl)){setError("Enter a valid public media URL.");return;}
    setBusy(true);setError("");setMessage("");
    try{
      let uploaded:null|{path:string;name:string;size:number;mime:string}=null;
      if(attachment){
        const client=getSupabaseBrowserClient();if(!client)throw new Error("File storage is unavailable.");
        const file=attachment.type.startsWith("image/")?await compressImage(attachment):attachment;
        if(file.size>300*1024)throw new Error("Attachment must be 300 KB or smaller.");
        const {data:userData}=await client.auth.getUser();if(!userData.user)throw new Error("Please sign in again.");
        const name=file.name.replace(/[^a-zA-Z0-9._-]/g,"-").slice(-90);const path=userData.user.id+"/"+crypto.randomUUID()+"-"+name;
        const {error:uploadError}=await client.storage.from("publishing-submissions").upload(path,file,{contentType:file.type||"application/octet-stream",upsert:false});
        if(uploadError)throw uploadError;uploaded={path,name,size:file.size,mime:file.type};
      }
      const response=await fetch("/api/public-backlinks",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+token},body:JSON.stringify({sourceUrl:source,targetUrl:target,anchorText:anchor,backlinkType:typeId,content,attachment:uploaded,externalMediaUrl,privacyConsent:true})});
      const result=await response.json();if(!response.ok)throw new Error(result.error||"Submission failed.");
      setMessage("Submission sent for administrator review.");setSource("");setTarget("");setAnchor("");setContent("");setAttachment(null);setExternalMediaUrl("");setPrivacyConsent(false);if(editorRef.current)editorRef.current.innerHTML="";
    }catch(e){setError(e instanceof Error?e.message:"Submission failed.");}finally{setBusy(false);}
  }
  return <main className="backlink-submit-page"><div className="backlink-submit-wrap">
    <span className="submit-eyebrow">INDEXINGO · COMMUNITY SUBMISSION</span><h1>Create a backlink <em>submission</em></h1>
    <p>Select a backlink type to open its specific fields. Upload only the file needed for that submission; every entry is reviewed before publication.</p>
    {!token?<section className="submit-card"><h2>Sign in required</h2><p>You need an Indexingo account to submit a backlink.</p><Link href="/account?next=%2Fbacklink-submit">Sign in or create account ↗</Link></section>:
    <form className="submit-card" onSubmit={submit}>
      <section className="backlink-type-picker"><label htmlFor="backlink-type-search">SEARCH 60 BACKLINK TYPES</label><input id="backlink-type-search" type="search" value={typeSearch} onChange={e=>setTypeSearch(e.target.value)} placeholder="Search profile, PDF, image, guest post…"/>
      {visibleGroups.map(group=><details className="backlink-type-group" key={group.id} open><summary>{group.label}<span>{group.types.length} types</span></summary><div className="backlink-type-options">{group.types.map(item=><button type="button" key={item.id} className={typeId===item.id?"selected":""} onClick={()=>{setTypeId(item.id);setContent("");setAttachment(null);if(editorRef.current)editorRef.current.innerHTML="";}}><span>{item.label}</span><small>Up to {item.maxWords.toLocaleString()} words</small></button>)}</div></details>)}</section>
      <div className="selected-type-summary"><strong>{selectedType.label}</strong><span>{selectedType.contentLabel} · {selectedType.contentRequired?"Required":"Optional"} · Max {selectedType.maxWords.toLocaleString()} words</span></div>
      <label>BACKLINK SOURCE PAGE<input type="url" required maxLength={2048} value={source} onChange={e=>setSource(e.target.value)} placeholder="https://publisher.example/your-page"/></label>
      <label>DESTINATION PAGE<input type="url" required maxLength={2048} value={target} onChange={e=>setTarget(e.target.value)} placeholder="https://yourwebsite.com/target-page"/></label>
      <label>ANCHOR TEXT <small>Text users click to reach your destination</small><input maxLength={300} value={anchor} onChange={e=>setAnchor(e.target.value)} placeholder="Exact clickable backlink text"/></label>
      {needsFile&&<section className="submit-upload-panel"><label>UPLOAD {selectedType.label.toUpperCase()}<small>Maximum 300 KB per file. Images are compressed to WebP automatically.</small><input type="file" accept={accept} onChange={e=>setAttachment(e.target.files?.[0]||null)}/></label>{attachment&&<p className="submit-type-guidance">Selected: {attachment.name} · {(attachment.size/1024).toFixed(1)} KB</p>}<label>OR PUBLIC FILE / MEDIA URL<input type="url" value={externalMediaUrl} onChange={e=>setExternalMediaUrl(e.target.value)} placeholder="https://…"/></label></section>}
      <section className="submit-editor"><div className="submit-editor-heading"><strong>{selectedType.contentLabel.toUpperCase()}</strong><span>{words.toLocaleString()} / {selectedType.maxWords.toLocaleString()} words</span></div>
        <div className="submit-editor-toolbar"><button type="button" onClick={()=>format("bold")}><b>B</b></button><button type="button" onClick={()=>format("italic")}><i>I</i></button><button type="button" onClick={()=>format("underline")}><u>U</u></button><button type="button" onClick={()=>format("formatBlock","h2")}>H2</button><button type="button" onClick={()=>format("insertUnorderedList")}>• List</button><button type="button" onClick={()=>format("insertOrderedList")}>1. List</button><button type="button" onClick={()=>{const url=window.prompt("Paste link URL");if(url)format("createLink",url);}}>Link</button><button type="button" className={htmlMode?"active":""} onClick={()=>{if(!htmlMode&&editorRef.current)setContent(editorRef.current.innerHTML);if(htmlMode&&editorRef.current)editorRef.current.innerHTML=content;setHtmlMode(v=>!v);}}>HTML / Code</button></div>
        {htmlMode?<textarea className="submit-html-editor" value={content} onChange={e=>setContent(e.target.value)} rows={12} spellCheck={false} placeholder="<h2>Heading</h2><p>Paste or write HTML here…"/>:<div ref={editorRef} className="submit-rich-editor" contentEditable suppressContentEditableWarning onInput={e=>setContent(e.currentTarget.innerHTML)} data-placeholder={"Write your "+selectedType.contentLabel.toLowerCase()+" here… format text, add links or paste content."}/>}
        <p className="submit-type-guidance">Rich text and HTML source are supported. Scripts, event handlers and unsafe embeds are removed before saving.</p>
      </section>
      <label className="submit-privacy-consent"><input type="checkbox" checked={privacyConsent} onChange={e=>setPrivacyConsent(e.target.checked)}/><span>I confirm I have permission to submit this content and file. I understand that source URL, destination URL, anchor text and approved submission details may be displayed publicly. My account contact details and uploaded file remain restricted to authorized reviewers unless the privacy notice states otherwise. I have read the <a href="/privacy" target="_blank" rel="noopener noreferrer">Privacy Policy</a>.</span></label>\n      <button disabled={!privacyConsent||busy||words>selectedType.maxWords||(selectedType.contentRequired&&!content.trim())}>{busy?"Uploading & submitting…":"Submit for admin approval →"}</button>
      {error&&<p className="submit-error" role="alert">{error}</p>}{message&&<p className="submit-success" role="status">{message}</p>}
    </form>}
    <Link className="submit-back" href="/backlink-listings">Browse public backlink listings ↗</Link>
  </div></main>;
}
