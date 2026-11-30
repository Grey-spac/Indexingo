import { NextRequest, NextResponse } from "next/server";
import dns from "node:dns/promises";
import net from "node:net";

export const runtime = "nodejs";
export const maxDuration = 30;

function privateIp(ip:string){
  if(net.isIPv4(ip)){const p=ip.split(".").map(Number);return p[0]===10||p[0]===127||p[0]===0||(p[0]===169&&p[1]===254)||(p[0]===172&&p[1]>=16&&p[1]<=31)||(p[0]===192&&p[1]===168)||p[0]>=224;}
  if(net.isIPv6(ip)){const x=ip.toLowerCase();return x==="::1"||x==="::"||x.startsWith("fc")||x.startsWith("fd")||x.startsWith("fe80:");}
  return true;
}
async function safeUrl(raw:string){
  let u:URL;try{u=new URL(raw)}catch{throw new Error("Invalid URL")}
  if(!["http:","https:"].includes(u.protocol))throw new Error("Only HTTP and HTTPS URLs are supported");
  if(u.username||u.password)throw new Error("URLs containing credentials are not allowed");
  const host=u.hostname.toLowerCase();
  if(host==="localhost"||host.endsWith(".localhost")||host.endsWith(".local"))throw new Error("Local hosts are not allowed");
  if(net.isIP(host)){if(privateIp(host))throw new Error("Private IP addresses are not allowed")}
  else{const records=await dns.lookup(host,{all:true});if(!records.length||records.some(r=>privateIp(r.address)))throw new Error("Host resolves to a private or restricted address");}
  return u;
}
function meta(html:string,name:string){const re=new RegExp('<meta[^>]+(?:name|property)=["\\']'+name+'["\\'][^>]+content=["\\']([^"\\']*)["\\'][^>]*>','i');const alt=new RegExp('<meta[^>]+content=["\\']([^"\\']*)["\\'][^>]+(?:name|property)=["\\']'+name+'["\\'][^>]*>','i');return html.match(re)?.[1]||html.match(alt)?.[1]||"";}
function extract(html:string,tag:string){return html.match(new RegExp('<'+tag+'\\b[^>]*>([\\s\\S]*?)<\\/'+tag+'>','i'))?.[1]?.replace(/<[^>]*>/g,"").trim().slice(0,300)||"";}

export async function POST(req:NextRequest){
  try{
    const body=await req.json();if(typeof body.url!=="string")return NextResponse.json({error:"URL is required"},{status:400});
    const original=await safeUrl(body.url);let current=original;let response:Response|null=null;
    for(let hop=0;hop<=5;hop++){
      response=await fetch(current.toString(),{redirect:"manual",signal:AbortSignal.timeout(18000),headers:{"User-Agent":"GREY-IndexPilot-Audit/1.0"}});
      if(![301,302,303,307,308].includes(response.status))break;
      const loc=response.headers.get("location");if(!loc)break;if(hop===5)throw new Error("Too many redirects");
      current=await safeUrl(new URL(loc,current).toString());
    }
    if(!response)throw new Error("No response received");
    const contentType=response.headers.get("content-type")||"";const xRobots=response.headers.get("x-robots-tag")||"";
    const html=contentType.includes("text/html")?(await response.text()).slice(0,1500000):"";
    const robotsMeta=meta(html,"robots")||meta(html,"googlebot");
    const canonical=html.match(/<link[^>]+rel=["'][^"']*canonical[^"']*["'][^>]+href=["']([^"']+)["']/i)?.[1]||html.match(/<link[^>]+href=["']([^"']+)["'][^>]+rel=["'][^"']*canonical/i)?.[1]||"";
    let robotsTxt="unknown";try{const rr=await fetch(new URL("/robots.txt",original.origin),{signal:AbortSignal.timeout(7000)});robotsTxt=rr.ok?"available":rr.status===404?"not_found":`http_${rr.status}`;}catch{robotsTxt="unreachable";}
    const noindex=/noindex/i.test(robotsMeta)||/noindex/i.test(xRobots);const redirected=current.toString()!==original.toString();
    const issue=response.status>=400?`HTTP ${response.status}`:noindex?"Noindex directive detected":redirected?"Redirected to a different URL":!contentType.includes("text/html")?"Non-HTML response":"No obvious blocking directive detected";
    return NextResponse.json({requestedUrl:body.url,finalUrl:current.toString(),httpStatus:response.status,contentType,redirect:redirected,title:extract(html,"title"),metaDescription:meta(html,"description"),h1:extract(html,"h1"),canonical,robotsMeta,xRobots,robotsTxt,noindex,indexStatus:"unverified",issue,auditedAt:new Date().toISOString()});
  }catch(e){return NextResponse.json({error:e instanceof Error?e.message:"Audit failed"},{status:422});}
}
