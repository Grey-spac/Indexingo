export type BacklinkGroup =
  | "profile_account" | "social_media" | "content_based" | "business_directory"
  | "media_document" | "community_discussion" | "other";

export type BacklinkType = {
  id: string;
  label: string;
  group: BacklinkGroup;
  category: string;
  maxWords: number;
  contentLabel: string;
  contentRequired: boolean;
};

const groups: { id: BacklinkGroup; label: string }[] = [
  { id: "profile_account", label: "Profile & Account Backlinks" },
  { id: "social_media", label: "Social Media Backlinks" },
  { id: "content_based", label: "Content-Based Backlinks" },
  { id: "business_directory", label: "Business & Directory Backlinks" },
  { id: "media_document", label: "Media & Document Backlinks" },
  { id: "community_discussion", label: "Community & Discussion Backlinks" },
  { id: "other", label: "Other Backlink Types" },
];

const entries: [string, BacklinkGroup, number, string, boolean][] = [
  ["Profile Creation Backlinks","profile_account",250,"Profile description",false],
  ["User Profile Backlinks","profile_account",250,"Profile description",false],
  ["Author Profile Backlinks","profile_account",300,"Author bio",false],
  ["Business Profile Backlinks","profile_account",300,"Business description",false],
  ["Forum Profile Backlinks","profile_account",250,"Profile description",false],
  ["Social Profile Backlinks","profile_account",250,"Profile description",false],
  ["Company Profile Backlinks","profile_account",300,"Company description",false],
  ["Social Bookmarking Backlinks","social_media",300,"Submission description",true],
  ["Social Networking Backlinks","social_media",300,"Post or profile description",false],
  ["Social Sharing Backlinks","social_media",300,"Share description",false],
  ["Video Sharing Backlinks","social_media",300,"Video description",false],
  ["Image Sharing Backlinks","social_media",250,"Image description",false],
  ["Document Sharing Backlinks","social_media",300,"Document description",false],
  ["Article Submission Backlinks","content_based",1500,"Article content",true],
  ["Guest Post Backlinks","content_based",2000,"Guest post content",true],
  ["Blog Submission Backlinks","content_based",1500,"Blog post content",true],
  ["Web 2.0 Backlinks","content_based",1000,"Page or post content",true],
  ["Blog Comment Backlinks","content_based",150,"Comment",true],
  ["Forum Comment Backlinks","content_based",150,"Comment",true],
  ["Q&A Backlinks","content_based",300,"Answer or contribution",true],
  ["Question & Answer Backlinks","content_based",300,"Answer or contribution",true],
  ["Press Release Backlinks","content_based",1000,"Press release content",true],
  ["Content Syndication Backlinks","content_based",1200,"Syndicated content or summary",true],
  ["Business Listing Backlinks","business_directory",500,"Business description",true],
  ["Local Citation Backlinks","business_directory",300,"Business details or description",false],
  ["General Directory Submission","business_directory",300,"Directory description",true],
  ["Niche Directory Submission","business_directory",400,"Niche listing description",true],
  ["Company Directory Backlinks","business_directory",400,"Company description",true],
  ["Startup Directory Backlinks","business_directory",500,"Startup description",true],
  ["Product Directory Backlinks","business_directory",500,"Product description",true],
  ["Website Directory Backlinks","business_directory",300,"Website description",true],
  ["PDF Submission Backlinks","media_document",1000,"PDF description or summary",false],
  ["PPT Submission Backlinks","media_document",500,"Presentation description",false],
  ["DOC Submission Backlinks","media_document",1000,"Document description",false],
  ["Infographic Submission Backlinks","media_document",300,"Infographic description",false],
  ["Image Submission Backlinks","media_document",250,"Image description or alt text",false],
  ["Video Submission Backlinks","media_document",500,"Video description",false],
  ["Audio Submission Backlinks","media_document",300,"Audio description",false],
  ["Forum Submission Backlinks","community_discussion",500,"Discussion post",true],
  ["Community Profile Backlinks","community_discussion",250,"Community profile description",false],
  ["Discussion Board Backlinks","community_discussion",500,"Discussion post",true],
  ["Reddit Backlinks","community_discussion",500,"Relevant contribution",true],
  ["Quora Backlinks","community_discussion",500,"Answer",true],
  ["Wiki Backlinks","community_discussion",500,"Reference contribution",true],
  ["Classified Submission Backlinks","other",500,"Classified listing description",true],
  ["Event Submission Backlinks","other",500,"Event description",true],
  ["Job Posting Backlinks","other",700,"Job description",true],
  ["Coupon Submission Backlinks","other",300,"Offer or coupon description",true],
  ["Resource Page Backlinks","other",500,"Resource pitch or description",true],
  ["Link Roundup Backlinks","other",300,"Resource suggestion",true],
  ["Testimonial Backlinks","other",250,"Testimonial",true],
  ["Review Backlinks","other",500,"Review content",true],
  ["Scholarship Backlinks","other",700,"Scholarship description",true],
  ["Broken Link Building Backlinks","other",500,"Outreach message or replacement resource",true],
  ["Unlinked Brand Mention Backlinks","other",300,"Outreach note",true],
  ["Partner & Sponsor Backlinks","other",500,"Partnership or sponsorship description",true],
  ["Podcast Backlinks","other",300,"Episode description or show notes",false],
  ["Interview Backlinks","other",700,"Interview content or summary",false],
  ["Tool Listing Backlinks","other",500,"Tool description",true],
  ["Template & Resource Backlinks","other",500,"Template or resource description",true],
];

export const BACKLINK_GROUPS = groups;
export const BACKLINK_TYPES: BacklinkType[] = entries.map(([label, group, maxWords, contentLabel, contentRequired], index) => ({
  id: "type_" + String(index + 1).padStart(2, "0"),
  label, group,
  category: group === "content_based" ? "editorial_outreach"
    : group === "business_directory" || group === "profile_account" || group === "community_discussion" ? "directories_profiles_communities"
    : group === "social_media" || group === "media_document" ? "media_brand_relationships"
    : "placement_risk_based",
  maxWords, contentLabel, contentRequired,
})));

export function countWords(value: string): number {
  return value.trim() ? value.trim().split(/\s+/).length : 0;
}

export function getBacklinkType(id: unknown): BacklinkType | undefined {
  return typeof id === "string" ? BACKLINK_TYPES.find(item => item.id === id) : undefined;
}
