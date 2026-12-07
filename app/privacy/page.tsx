import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Indexingo handles account, backlink submission, contact and optional analytics information.",
  alternates: { canonical: "/privacy" },
  openGraph: { title: "Indexingo Privacy Policy", description: "Learn how Indexingo handles website and account information.", url: "/privacy", type: "website" }
};

export default function PrivacyPage() {
  return (
    <div className="site-page">
      <div className="page-wrap">
        <main className="subpage-content legal-content">
          <span className="page-eyebrow">IMPORTANT INFORMATION</span>
          <h1>Privacy <em>Policy.</em></h1>
          <p className="page-lead">Last updated: 7 December 2026</p>

          <h2>Information you provide</h2>
          <p>When you create an account or contact Indexingo, we process the account and contact details you choose to provide. Do not submit passwords, payment information, government identity numbers, health information or other sensitive personal information in backlink content or public listing fields.</p>

          <h2>Backlink submissions</h2>
          <p>When you submit a backlink, Indexingo processes your account identifier and the information you enter in the submission form. This may include the source page URL, destination URL, anchor text, backlink type, public business or profile details, article or post content, optional custom HTML and CSS, and the name, size and type of an uploaded file. We do not ask for your account password or private contact details as part of a backlink submission.</p>
          <p>We use this information to receive, validate, moderate and administer submissions, prevent duplicate or abusive entries, communicate about a submission where necessary, and publish approved listing details. Source URLs, destination URLs, anchor text, submitted public-facing fields and approved content may be displayed in the public backlink directory. Account identifiers, moderation notes and private file storage paths are not intended for public display. Uploaded files are stored in restricted storage and are accessible only through authorized application workflows.</p>
          <p>Submit only material you have permission to share. Do not include personal phone numbers, private addresses, private email addresses or other people's personal data unless you have a lawful basis and permission to provide it. Indexingo may reject or remove content that is unsafe, unlawful, misleading, infringing or unsuitable for publication.</p>

          <h2>Purpose, choice and consent</h2>
          <p>The backlink submission consent checkbox records that you have permission to submit the material and have been shown this notice. The system records the consent status, time and notice version with the submission. You may choose not to submit; the submission form will not send the entry without confirmation. You can request withdrawal of consent or deletion by contacting the privacy contact below. Withdrawal does not affect processing already carried out lawfully before the request, and some records may need to be retained where required for legal claims, security or compliance.</p>

          <h2>Retention and deletion</h2>
          <p>We keep submission information only for as long as it is reasonably needed to review, publish, maintain, investigate or resolve the submission and related security or legal matters. When the purpose is no longer served, we will delete or de-identify the information, unless retention is required by law or is reasonably necessary for legal claims, fraud prevention or security. You can request access, correction, erasure or withdrawal using the privacy contact below.</p>

          <h2>How information is used and shared</h2>
          <p>Submission data is stored in the connected Supabase database and restricted file storage. Website hosting and infrastructure providers may process information to operate the service. We do not sell backlink submission information. We limit access to authorized personnel and service providers who need it to operate or secure Indexingo.</p>

          <h2>Security</h2>
          <p>Indexingo uses account authentication, access controls and restricted storage for submission files. No internet system can be guaranteed completely secure. If a personal data breach occurs, we will follow the notification and response requirements applicable under law.</p>

          <h2>Analytics and cookies</h2>
          <p>If optional analytics are enabled through your cookie choice, the website may load configured services such as Google Analytics 4, Google Tag Manager and Microsoft Clarity to understand site usage and improve usability. These services may collect device, browser and interaction information under their respective provider policies. You can reject optional analytics or change your choice using Privacy settings.</p>

          <h2>Your privacy requests and grievances</h2>
          <p>You may request access to, correction of or erasure of personal data, withdraw consent, or raise a privacy grievance by emailing <a href="mailto:rishabhgoko@gmail.com">rishabhgoko@gmail.com</a>. Include the account email or submission reference needed to identify your request, but do not send passwords or identity documents unless specifically required through a secure process. We will review and respond within the time required by applicable law. You may also use the complaint mechanism made available by the Data Protection Board of India where applicable.</p>

          <h2>Policy updates</h2>
          <p>We may update this notice when Indexingo features, service providers or legal requirements change. The notice version shown at the time of a backlink submission is recorded with that submission.</p>
        </main>
      </div>
    </div>
  );
}
