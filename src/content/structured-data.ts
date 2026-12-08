import "server-only";
import type { Portfolio } from "./types";
import { canonicalSectionUrl } from "@/lib/routes";

/** Use only approved public fields, never account metadata or reference contacts. */
export function personJsonLd(portfolio: Portfolio): string | undefined {
  const {site,hero,about,owner,education}=portfolio;
  if (!site.originApproved) return;
  const url=canonicalSectionUrl(site.origin,owner.slug,"home");
  const profile=site.profileImage;
  const image=profile.kind==="image" && profile.src.startsWith("/") ? new URL(profile.src,site.origin).href : undefined;
  // Only clearly identified degree records count as alma mater; membership is not a degree.
  const schools=[...new Set(education.educations.filter(e=>/^(?:bsc|msc|ba|ma|phd|bachelor|master|doctor)\b/i.test(e.title)&&! /present|progress|expected/i.test(e.dateLabel)).map(e=>e.institution))];
  const value={"@context":"https://schema.org","@type":"Person","@id":`${url}#person`,name:hero.name,url,description:site.seo.description??about.tagline,
    ...(image?{image}:{}),sameAs:site.socialProfiles.map(link=>link.href),...(schools.length?{alumniOf:schools.map(name=>({"@type":"EducationalOrganization",name}))}:{})};
  // Prevent a JSON value from closing the script element or creating executable markup.
  return JSON.stringify(value).replace(/</g,"\\u003c").replace(/\u2028/g,"\\u2028").replace(/\u2029/g,"\\u2029");
}
