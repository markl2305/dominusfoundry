import Link from "next/link";
import { PageHero, More } from "@/components/site/primitives";
import ArticleIndex from "@/components/site/qp/ArticleIndex";
import "@/components/site/pages/learn.css";
import "@/app/styles/pages/qp-b.css";
import "@/app/styles/pages/articles.css";

const title = "Forge Workflow: From LiDAR Scan to Proposal";
const description =
  "Follow a Forge job from LiDAR capture on an iPhone or iPad through takeoff, a bill of materials, and a proposal for a commercial installation.";

export const metadata = {
  title,
  description,
  alternates: {
    canonical:
      "https://dominusfoundry.com/learn/platform/ai-software-company-for-construction-and-trades",
  },
};

const articleJsonLd = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: title,
  description,
  author: { "@type": "Organization", name: "Dominus Foundry" },
  publisher: {
    "@type": "Organization",
    name: "Dominus Foundry™ LLC",
    logo: {
      "@type": "ImageObject",
      url: "https://dominusfoundry.com/logo-full.svg",
    },
  },
  mainEntityOfPage:
    "https://dominusfoundry.com/learn/platform/ai-software-company-for-construction-and-trades",
};

const faq = [
  {
    q: "How does a site scan become a proposal in Forge?",
    a: "Field capture, estimating, proposals, and project workflow share one data model. The scan supplies the measurements for the takeoff, which feeds the equipment list and proposal.",
  },
  {
    q: "Which trade verticals does Forge serve?",
    a: "Forge serves commercial security and AV integrators — its most mature vertical — and roofing contractors. Fire/life safety and solar are on the roadmap as the next phase.",
  },
  {
    q: "Does Forge replace existing tools or integrate with them?",
    a: "Forge is designed to consolidate point solutions for estimating, proposals, field documentation, CRM, and project management into one platform. It syncs invoicing with QuickBooks and supports guided one-time data migration from tools like D-Tools.",
  },
  {
    q: "Is Forge suitable for small contracting businesses?",
    a: "Yes. Forge products are custom quoted for each company. Scope and terms are agreed before you commit.",
  },
  {
    q: "How does Forge handle data security?",
    a: "Each company's records, operating instructions, and permissions remain specific to that company, and access follows the sources and authority it approves. Record delivery and data terms are set in the company's agreement.",
  },
];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faq.map(({ q, a }) => ({
    "@type": "Question",
    name: q,
    acceptedAnswer: { "@type": "Answer", text: a },
  })),
};

export default function AiSoftwareCompanyPage() {
  return (
    <div className="qpb qp-guide">
      <PageHero
        eyebrow="Learn — Platform"
        title={title}
        lead={<h2 className="lead">
          Follow a commercial installation from field measurements to the proposal
          you hand to the client.
        </h2>}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <section className="section pg-learn">
        <div className="wrap">
        <div className="qp-read has-index">
        <div className="qp-read-col">
        <div className="article">
          <h3>1. Capture the site</h3>
          <p>
            A field technician uses an iPhone or iPad Pro to capture the site with LiDAR.
            The scan supplies the measurements for the takeoff.
          </p>

          <h3>2. Build the takeoff and equipment list</h3>
          <p>
            Forge connects the takeoff to the equipment catalog to produce the bill of
            materials. The estimate draws on the same site data collected in the field.
          </p>

          <h3>3. Turn the estimate into a proposal</h3>
          <p>
            The proposal carries forward the measurements and equipment list from the
            estimate. After the customer signs, the same job record connects the
            agreement to project work and invoicing.
          </p>

          <h3>Who builds Forge</h3>
          <p>
            Forge is built by Dominus Foundry, a founder-led technology company that builds
            Sabina, your company&apos;s own AI. Forge
            is the company&apos;s contractor vertical and first proof point, not the limit of what it
            builds. The team combines
            hands-on trade-industry operating experience with software engineering — the
            platform reflects actual field operations, not a generic SaaS template applied
            to construction. Dominus Foundry holds multiple provisional patent filings
            related to the Forge platform and its capture technology.
          </p>

          <h3>
            Trade verticals supported
          </h3>
          <ul>
            <li>
              <strong>Security and AV integrators.</strong> The primary vertical and most
              mature implementation — scanning, design, BOM, and proposal workflows built
              for integrators.
            </li>
            <li>
              <strong>Roofing contractors.</strong> A dedicated vertical with
              roofing-specific measurement, material catalogs, and estimation logic, in
              production with real contractors today.
            </li>
            <li>
              <strong>Fire/life safety and solar</strong> are on the roadmap as the next
              phase, not trades Forge serves today.
            </li>
          </ul>

          <p>
            If you are evaluating vendors, see the{" "}
            <Link href="/learn/platform/ai-software-for-construction-and-trades">
              comparison of Forge, Procore, Buildertrend, and D-Tools
            </Link>.
          </p>

          <h3>Getting started</h3>
          <p>
            The fastest way to evaluate Forge is a live demo — scan a room and watch it
            become a proposal in real time. Visit{" "}
            <a href="/technology">
              Forge
            </a>{" "}
            to explore the platform. For a Forge quote, {" "}
            <a href="mailto:mark@dominusfoundry.com?subject=Ask%20about%20Forge%20tools">
              ask about Forge tools
            </a>
            .
          </p>

          <h3>Common questions</h3>
          <div className="learn-faq">
            {faq.map(({ q, a }) => (
              <More key={q} summary={<h4>{q}</h4>}>
                <p>{a}</p>
              </More>
            ))}
          </div>

          <p>
            <Link href="/learn">
              ← All Learn articles
            </Link>
          </p>
        </div>
        </div>
        <ArticleIndex />
        </div>
        </div>
      </section>
    </div>
  );
}
