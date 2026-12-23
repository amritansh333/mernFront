import React, { useEffect, useState } from "react";
import {
  useLocation,
  useNavigate,
  useNavigationType,
  useSearchParams,
} from "react-router-dom";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Factory,
  FolderOpen,
  Mail,
  MapPin,
  Minus,
  PenLine,
  Phone,
  Plus,
  Upload,
  FileUp,
  Users,
} from "lucide-react";
import PageHeroBanner from "@/components/hero-banner/PageHeroBanner";
import ContactUsImage from "@/assets/contact-us.webp";
import QuoteRequestForm from "@/components/contact/QuoteRequestForm";
import DrawingRequestForm from "@/components/contact/DrawingRequestForm";
import type { ProductInterestContext } from "@/types/product";

type Tab = "quote" | "drawing";

function getProductInterest(
  state: unknown,
): ProductInterestContext | undefined {
  if (
    !state ||
    typeof state !== "object" ||
    !("productInterest" in state) ||
    !state.productInterest ||
    typeof state.productInterest !== "object"
  ) {
    return undefined;
  }

  const interest = state.productInterest;
  const context: ProductInterestContext = {};
  for (const level of [
    "category",
    "subcategory",
    "brand",
    "product",
  ] as const) {
    const value = interest[level];
    if (typeof value === "string" && value.trim()) context[level] = value;
  }

  return Object.values(context).some(Boolean) ? context : undefined;
}

const folders = [
  {
    id: "corporate",
    title: "Corporate Office",
    subtitle: "Kanpur · Corporate Office",
    tone: "corporate",
    icon: Building2,
  },
  {
    id: "works",
    title: "Works",
    subtitle: "Unnao · Manufacturing",
    tone: "works",
    icon: Factory,
  },
  {
    id: "associate",
    title: "Associate Concerns",
    subtitle: "KBK Plascon",
    tone: "associate",
    icon: Users,
  },
  {
    id: "distributor",
    title: "Distributors",
    subtitle: "Regional contacts",
    tone: "distributor",
    icon: MapPin,
  },
];

export default function ContactPage() {
  const [activeTab, setActiveTab] = useState<Tab>("quote");
  const [activeContactFolder, setActiveContactFolder] = useState<string | null>(
    null,
  );
  const location = useLocation();
  const navigate = useNavigate();
  const navigationType = useNavigationType();
  const [searchParams] = useSearchParams();
  const productInterest =
    navigationType === "PUSH" ? getProductInterest(location.state) : undefined;

  useEffect(() => {
    const tab = searchParams.get("tab");
    if (tab === "quote" || tab === "drawing") setActiveTab(tab);
  }, [searchParams]);

  const handleTabChange = (tab: Tab) => {
    setActiveTab(tab);
    navigate(`/contact?tab=${tab}`, { replace: true });
  };

  const activeFolder = folders.find(
    (folder) => folder.id === activeContactFolder,
  );
  const tabButtonBase =
    "inline-flex w-fit items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold border transition-all duration-200 rounded-2xl whitespace-nowrap";

  const pageTexture = {
    backgroundColor: "#FFFFFF",
    backgroundImage: `
      linear-gradient(
        90deg,
        #FFFFFF 0%,
        #FDFEFF 25%,
        #F5FAFC 55%,
        #EAF5F9 80%,
        #E3F1F7 100%
      )
    `,
  };

  return (
    <div className="min-h-screen bg-white pt-16" style={pageTexture}>
      <PageHeroBanner
        eyebrow="Get in Touch"
        title="Contact"
        highlight="Us"
        image={ContactUsImage}
        imageAlt="Contact Us"
        imagePosition="center center"
        breadcrumbs={[{ label: "Home", to: "/" }, { label: "Contact" }]}
      />
      <section className="border-b border-divider">
        <div className="container max-w-7xl mx-auto px-5 sm:px-6 py-6 sm:py-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="max-w-2xl">
              <p className="section-label mb-1">LET'S CONNECT</p>
              <h2 className="font-heading text-2xl sm:text-2xl text-charcoal mb-1">
                How can we help you?
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed max-w-xl">
                Request a Quote or Send us your Engineering Drawing. Our team is
                ready to assist you.
              </p>
            </div>
            <div className="flex w-full flex-wrap items-center justify-center gap-3 lg:w-auto lg:justify-end">
              <button
                type="button"
                onClick={() => handleTabChange("quote")}
                aria-pressed={activeTab === "quote"}
                className={`group ${tabButtonBase} transition-all duration-300 rounded-3xl ease-out hover:scale-[1.04] hover:-translate-y-0.5 active:scale-[0.98] ${
                  activeTab === "quote"
                    ? "bg-primary text-primary-foreground border-primary shadow-md shadow-primary/20"
                    : "bg-white text-charcoal border-border hover:border-primary/50 hover:bg-primary/5 hover:text-primary"
                }`}
              >
                <PenLine className="w-4 h-4" />
                <span>Request a Quote</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-300 ease-out group-hover:translate-x-1" />
              </button>

              <button
                type="button"
                onClick={() => handleTabChange("drawing")}
                aria-pressed={activeTab === "drawing"}
                className={`group ${tabButtonBase} transition-all duration-300 rounded-3xl ease-out hover:scale-[1.04] hover:-translate-y-0.5 active:scale-[0.98] ${
                  activeTab === "drawing"
                    ? "bg-primary text-primary-foreground border-primary shadow-md shadow-primary/20"
                    : "bg-white text-charcoal border-border hover:border-primary/50 hover:bg-primary/5 hover:text-primary"
                }`}
              >
                <FileUp className="w-4 h-4" />
                <span>Send Your Drawing</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-300 ease-out group-hover:translate-x-1" />
              </button>
            </div>
          </div>
        </div>
      </section>

      <div className="container max-w-7xl mx-auto px-5 sm:px-6 py-6 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12 items-stretch mb-10 sm:mb-14">
          <div className="order-1 lg:order-2 lg:col-span-2 min-w-0">
            {activeTab === "quote" ? (
              <QuoteRequestForm productInterest={productInterest} />
            ) : (
              <DrawingRequestForm />
            )}
          </div>
          <aside className="order-2 lg:order-1 lg:col-span-1 quote-sidebar">
            <div className="quote-sidebar-card quote-technical-card">
              <div className="quote-card-topline">
                <span className="quote-card-icon">
                  <Mail className="w-5 h-5" />
                </span>
                <span className="section-label">Technical Team</span>
              </div>
              <h3 className="quote-card-title">Need technical assistance?</h3>
              <p className="quote-card-description">
                Get expert guidance on material selection, machining
                specifications, or application requirements from our technical
                team.
              </p>
              <a href="mailto:info@polyrib.com" className="quote-email-link">
                <span>info@polyrib.com</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <span className="quote-card-watermark" aria-hidden="true">
                <Mail />
              </span>
            </div>
            <div className="quote-sidebar-card quote-why-card">
              <div className="quote-why-heading">
                <span className="quote-why-icon">
                  <CheckCircle2 className="w-5 h-5" />
                </span>
                <div>
                  <span className="quote-why-eyebrow">
                    The Polyrib Advantage
                  </span>
                  <h3 className="quote-why-title">
                    Why engineers choose Polyrib
                  </h3>
                </div>
              </div>
              <ul className="quote-benefit-list">
                {[
                  "Application-driven material selection",
                  "Precision machining to your drawings",
                  "Custom & batch manufacturing",
                  "ISO 9001 certified quality assurance",
                  "Technical datasheets for all materials",
                ].map((item) => (
                  <li key={item}>
                    <span className="quote-benefit-check">
                      <CheckCircle2 />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <span className="quote-why-decoration" aria-hidden="true" />
            </div>
          </aside>
        </div>
        <section
          className="contact-folder-section"
          aria-label="Contact information folders"
        >
          <p className="section-label mb-4">Contact Information</p>
          <div className="contact-folder-grid">
            {folders.map((folder) => {
              const isActive = activeContactFolder === folder.id;
              return (
                <button
                  key={folder.id}
                  type="button"
                  onClick={() =>
                    setActiveContactFolder(isActive ? null : folder.id)
                  }
                  aria-expanded={isActive}
                  aria-label={`${isActive ? "Close" : "Open"} ${folder.title} contact folder`}
                  className={`contact-folder-card contact-folder-card--${folder.tone} ${isActive ? "contact-folder-card--active" : ""}`}
                >
                  <svg
                    className="contact-folder-shape"
                    viewBox="0 0 400 260"
                    preserveAspectRatio="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                  >
                    <defs>
                      <linearGradient
                        id={`folder-background-gradient-${folder.id}`}
                        x1="0%"
                        y1="0%"
                        x2="100%"
                        y2="0%"
                      >
                        <stop offset="0%" stopColor="#C5E3F0" />
                        <stop offset="20%" stopColor="#D3EAF4" />
                        <stop offset="45%" stopColor="#E6F2F8" />
                        <stop offset="75%" stopColor="#F5FAFC" />
                        <stop offset="100%" stopColor="#FFFFFF" />
                      </linearGradient>
                      <pattern
                        id={`folder-technical-pattern-${folder.id}`}
                        width="72"
                        height="72"
                        patternUnits="userSpaceOnUse"
                      >
                        <g
                          fill="none"
                          stroke="#279ECE"
                          strokeWidth="0.85"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          opacity="0.13"
                        >
                          <path d="M8 18 H27 L35 10 H58" />
                          <path d="M20 54 H39 L47 46 H68" />
                          <path d="M8 18 V34 H18" />
                          <path d="M58 10 V26 H68" />
                        </g>
                        <g fill="#279ECE" opacity="0.17">
                          <circle cx="8" cy="18" r="1.5" />
                          <circle cx="35" cy="10" r="1.5" />
                          <circle cx="58" cy="10" r="1.5" />
                          <circle cx="20" cy="54" r="1.5" />
                          <circle cx="47" cy="46" r="1.5" />
                          <circle cx="68" cy="46" r="1.5" />
                        </g>
                      </pattern>
                      <linearGradient
                        id={`folder-pattern-fade-${folder.id}`}
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop offset="0%" stopColor="white" stopOpacity="0.9" />
                        <stop
                          offset="42%"
                          stopColor="white"
                          stopOpacity="0.55"
                        />
                        <stop
                          offset="72%"
                          stopColor="white"
                          stopOpacity="0.12"
                        />
                        <stop offset="100%" stopColor="white" stopOpacity="0" />
                      </linearGradient>
                      <mask
                        id={`folder-pattern-mask-${folder.id}`}
                        maskUnits="userSpaceOnUse"
                        x="0"
                        y="0"
                        width="400"
                        height="260"
                      >
                        <rect
                          width="400"
                          height="260"
                          fill={`url(#folder-pattern-fade-${folder.id})`}
                        />
                      </mask>
                    </defs>
                    <path
                      className="contact-folder-shape-fill"
                      style={{
                        fill: `url(#folder-background-gradient-${folder.id})`,
                      }}
                      d="M 16 20 Q 16 8 28 8 L 132 8 Q 142 8 148 16 L 164 36 Q 170 42 178 42 L 372 42 Q 384 42 384 54 L 384 236 Q 384 248 372 248 L 28 248 Q 16 248 16 236 Z"
                    />
                    <path
                      d="M 16 20 Q 16 8 28 8 L 132 8 Q 142 8 148 16 L 164 36 Q 170 42 178 42 L 372 42 Q 384 42 384 54 L 384 236 Q 384 248 372 248 L 28 248 Q 16 248 16 236 Z"
                      fill={`url(#folder-technical-pattern-${folder.id})`}
                      mask={`url(#folder-pattern-mask-${folder.id})`}
                      pointerEvents="none"
                    />
                    <path
                      className="contact-folder-shape-stroke"
                      d="M 16 20 Q 16 8 28 8 L 132 8 Q 142 8 148 16 L 164 36 Q 170 42 178 42 L 372 42 Q 384 42 384 54 L 384 236 Q 384 248 372 248 L 28 248 Q 16 248 16 236 Z"
                    />
                  </svg>
                  <span className="contact-folder-inner">
                    <span className="contact-folder-info">
                      <span className="contact-folder-title">
                        {folder.title}
                      </span>
                      <span className="contact-folder-subtitle">
                        {folder.subtitle}
                      </span>
                    </span>
                    <span className="contact-folder-action">
                      {isActive ? <Minus /> : <Plus />}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
          {activeFolder && (
            <div className="contact-folder-panel-wrapper contact-folder-panel-wrapper--open">
              <div
                key={activeFolder.id}
                id={`contact-folder-content-${activeFolder.id}`}
                className={`contact-folder-panel contact-folder-panel--${activeFolder.tone}`}
                role="region"
                aria-label={`${activeFolder.title} contact details`}
              >
                <div className="contact-folder-panel-header">
                  <div className="contact-folder-panel-heading">
                    <div className="contact-folder-panel-icon">
                      <FolderOpen />
                    </div>
                    <h3 className="contact-folder-panel-title">
                      {activeFolder.title}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveContactFolder(null)}
                    className="contact-folder-close"
                    aria-label="Close selected contact folder"
                  >
                    <Minus />
                    <span>Close</span>
                  </button>
                </div>

                {activeContactFolder === "corporate" && (
                  <div className="contact-folder-content">
                    <div className="contact-details-list">
                      <div className="contact-detail-row">
                        <MapPin className="contact-detail-icon" />
                        <p>
                          24/186, Birhana Road,
                          <br />
                          Kanpur – 208001, Uttar Pradesh
                        </p>
                      </div>
                      <a href="tel:05124056299" className="contact-detail-link">
                        <Phone className="contact-detail-icon" />
                        <span>0512-4056299</span>
                      </a>
                    </div>
                  </div>
                )}

                {activeContactFolder === "works" && (
                  <div className="contact-folder-content">
                    <div className="contact-details-list">
                      <div className="contact-detail-row">
                        <MapPin className="contact-detail-icon" />
                        <p>
                          191, Akrampur Industrial Estate,
                          <br />
                          Unnao – 209862, Uttar Pradesh, India
                        </p>
                      </div>
                      <div className="contact-phone-group">
                        {[
                          "0515-3505329",
                          "9936794816",
                          "9936794805",
                          "9936794868",
                        ].map((number) => (
                          <a
                            key={number}
                            href={`tel:${number.replace(/[^0-9+]/g, "")}`}
                            className="contact-detail-link"
                          >
                            <Phone className="contact-detail-icon" />
                            <span>{number}</span>
                          </a>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {activeContactFolder === "associate" && (
                  <div className="contact-folder-content">
                    <div className="contact-details-list">
                      <div className="contact-detail-row">
                        <MapPin className="contact-detail-icon" />
                        <p>
                          53, Akrampur Industrial Estate,
                          <br />
                          Unnao – 209862, Uttar Pradesh, India
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {activeContactFolder === "distributor" && (
                  <div className="contact-folder-content contact-folder-content--distributors">
                    <article className="distributor-region">
                      <div className="distributor-region-heading">
                        <span className="distributor-region-marker">
                          <MapPin />
                        </span>
                        <h4>Delhi – Okhla</h4>
                      </div>
                      <p className="distributor-company">
                        KBK Polymers Pvt. Ltd.
                      </p>
                      <p className="distributor-address">
                        A-107, DDA Complex, Okhla Industrial Area Phase 2
                      </p>
                      <div className="distributor-links">
                        <a
                          href="tel:+911126384242"
                          className="contact-detail-link"
                        >
                          <Phone className="contact-detail-icon" />
                          <span>+91 11 26384242 / 4343</span>
                        </a>
                        <a
                          href="tel:+919871199895"
                          className="contact-detail-link"
                        >
                          <Phone className="contact-detail-icon" />
                          <span>+91 9871199895</span>
                        </a>
                        <a
                          href="mailto:polyrib@rediffmail.com"
                          className="contact-detail-link"
                        >
                          <Mail className="contact-detail-icon" />
                          <span>polyrib@rediffmail.com</span>
                        </a>
                      </div>
                    </article>

                    <article className="distributor-region">
                      <div className="distributor-region-heading">
                        <span className="distributor-region-marker">
                          <MapPin />
                        </span>
                        <h4>Maharashtra – Bhiwandi</h4>
                      </div>
                      <p className="distributor-company">
                        KBK Polymers Pvt. Ltd.
                      </p>
                      <p className="distributor-address">
                        B-37, 38 Paresh Complex, Village Kalher,
                        <br />
                        Bhiwandi – 421302, Maharashtra
                      </p>
                      <div className="distributor-links">
                        <a
                          href="tel:02522276225"
                          className="contact-detail-link"
                        >
                          <Phone className="contact-detail-icon" />
                          <span>02522-276225</span>
                        </a>
                        <a
                          href="tel:+917738066056"
                          className="contact-detail-link"
                        >
                          <Phone className="contact-detail-icon" />
                          <span>+91 7738060656</span>
                        </a>
                        <a
                          href="mailto:kbk_sachin@polyrib.com"
                          className="contact-detail-link"
                        >
                          <Mail className="contact-detail-icon" />
                          <span>kbk_sachin@polyrib.com</span>
                        </a>
                      </div>
                    </article>

                    <article className="distributor-region">
                      <div className="distributor-region-heading">
                        <span className="distributor-region-marker">
                          <MapPin />
                        </span>
                        <h4>Gujarat – Ahmedabad</h4>
                      </div>
                      <p className="distributor-company">
                        KBK Polymers Pvt. Ltd.
                      </p>
                      <p className="distributor-address">
                        National Bobin Compound, 239 Pushkar Industrial Estate,
                        <br />
                        Opp. Macons Factory, PH1 DIDC Vatwa,
                        <br />
                        Ahmedabad – 382445, Gujarat, India
                      </p>
                      <div className="distributor-links">
                        {["9936794816", "9651999807"].map((number) => (
                          <a
                            key={number}
                            href={`tel:${number}`}
                            className="contact-detail-link"
                          >
                            <Phone className="contact-detail-icon" />
                            <span>{number}</span>
                          </a>
                        ))}
                        <a
                          href="mailto:kbk_pk@polyrib.com"
                          className="contact-detail-link"
                        >
                          <Mail className="contact-detail-icon" />
                          <span>kbk_pk@polyrib.com</span>
                        </a>
                      </div>
                    </article>

                    <article className="distributor-region distributor-region--central">
                      <div className="distributor-region-heading">
                        <span className="distributor-region-marker">
                          <Mail />
                        </span>
                        <h4>Central Contact</h4>
                      </div>
                      <div className="distributor-links">
                        <a
                          href="mailto:info@polyrib.com"
                          className="contact-detail-link"
                        >
                          <Mail className="contact-detail-icon" />
                          <span>info@polyrib.com</span>
                        </a>
                        <a
                          href="https://www.polyrib.com"
                          target="_blank"
                          rel="noreferrer"
                          className="contact-detail-link"
                        >
                          <ArrowRight className="contact-detail-icon" />
                          <span>www.polyrib.com</span>
                        </a>
                      </div>
                    </article>
                  </div>
                )}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
