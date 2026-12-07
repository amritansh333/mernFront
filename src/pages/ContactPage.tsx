import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowRight, Building2, Factory, FolderOpen, Mail, MapPin, Minus, PenLine, Phone, Upload, Users } from "lucide-react";
import PageHeroBanner from "@/components/hero-banner/PageHeroBanner";
import ContactUsImage from "@/assets/contact-us.jpeg";
import QuoteRequestForm from "@/components/contact/QuoteRequestForm";
import DrawingRequestForm from "@/components/contact/DrawingRequestForm";

type Tab = "quote" | "drawing";

const folders = [
  { id: "corporate", title: "Corporate Office", subtitle: "Kanpur · Corporate Office", icon: Building2 },
  { id: "works", title: "Works", subtitle: "Unnao · Manufacturing", icon: Factory },
  { id: "associate", title: "Associate Concerns", subtitle: "KBK Plascon", icon: Users },
  { id: "distributor", title: "Distributors", subtitle: "Regional contacts", icon: MapPin },
];

export default function ContactPage() {
  const [activeTab, setActiveTab] = useState<Tab>("quote");
  const [activeContactFolder, setActiveContactFolder] = useState<string | null>(null);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const tab = searchParams.get("tab");
    if (tab === "quote" || tab === "drawing") setActiveTab(tab);
  }, [searchParams]);

  const handleTabChange = (tab: Tab) => {
    setActiveTab(tab);
    navigate(`/contact?tab=${tab}`, { replace: true });
  };

  const activeFolder = folders.find((folder) => folder.id === activeContactFolder);
  const tabButtonBase = "flex w-full items-center justify-center gap-2.5 px-5 py-3.5 text-sm font-semibold border transition-all duration-200 rounded-xl";

  return (
    <div className="min-h-screen bg-white pt-16">
      <PageHeroBanner eyebrow="Get in Touch" title="Contact" highlight="Us" image={ContactUsImage} imageAlt="Contact Us" imagePosition="center center" breadcrumbs={[{ label: "Home", to: "/" }, { label: "Contact" }]} />
      <section className="border-b border-divider">
        <div className="container max-w-7xl mx-auto px-5 sm:px-6 py-8 sm:py-10">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-7">
            <div className="max-w-2xl">
              <p className="section-label mb-3">LET'S CONNECT</p>
              <h2 className="font-heading text-2xl sm:text-3xl text-charcoal mb-3">How can we help you?</h2>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-xl">Request a quote for standard products or send us your engineering drawing for custom-machined components. Our team is ready to assist you.</p>
            </div>
            <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-3 w-full lg:w-auto lg:min-w-[440px]">
              <button type="button" onClick={() => handleTabChange("quote")} aria-pressed={activeTab === "quote"} className={`${tabButtonBase} ${activeTab === "quote" ? "bg-primary text-primary-foreground border-primary" : "bg-white text-charcoal border-border"}`}><PenLine className="w-4 h-4" /><span>Request a Quote</span><ArrowRight className="w-4 h-4" /></button>
              <button type="button" onClick={() => handleTabChange("drawing")} aria-pressed={activeTab === "drawing"} className={`${tabButtonBase} ${activeTab === "drawing" ? "bg-primary text-primary-foreground border-primary" : "bg-white text-charcoal border-border"}`}><Upload className="w-4 h-4" /><span>Send Your Drawing</span><ArrowRight className="w-4 h-4" /></button>
            </div>
          </div>
        </div>
      </section>

      <div className="container max-w-7xl mx-auto px-5 sm:px-6 py-10 sm:py-16">
        <section className="mb-10 sm:mb-14" aria-label="Contact information folders">
          <p className="section-label mb-4">Contact Information</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {folders.map((folder) => {
              const Icon = folder.icon;
              const isActive = activeContactFolder === folder.id;
              return (
                <button key={folder.id} type="button" onClick={() => setActiveContactFolder(isActive ? null : folder.id)} aria-expanded={isActive} className={`border rounded-xl p-5 text-left transition-colors ${isActive ? "border-primary bg-primary/5" : "border-border bg-white hover:border-primary"}`}>
                  <Icon className="w-5 h-5 text-primary mb-3" /><h3 className="font-heading text-lg text-charcoal">{folder.title}</h3><p className="text-xs text-muted-foreground mt-1">{folder.subtitle}</p>
                </button>
              );
            })}
          </div>
          {activeFolder && (
            <div className="mt-4 border border-border rounded-xl bg-white p-5 sm:p-6">
              <div className="flex items-center justify-between mb-4"><div className="flex items-center gap-3"><FolderOpen className="w-5 h-5 text-primary" /><h3 className="font-heading text-xl text-charcoal">{activeFolder.title}</h3></div><button type="button" onClick={() => setActiveContactFolder(null)} className="inline-flex items-center gap-1 text-sm text-primary"><Minus className="w-4 h-4" />Close</button></div>
              {activeContactFolder === "corporate" && <div className="space-y-3"><p className="flex gap-2"><MapPin className="w-4 h-4 text-primary shrink-0" />24/186, Birhana Road, Kanpur - 208001, Uttar Pradesh</p><a href="tel:05124056299" className="flex gap-2"><Phone className="w-4 h-4 text-primary" />0512-4056299</a></div>}
              {activeContactFolder === "works" && <div className="space-y-3"><p className="flex gap-2"><MapPin className="w-4 h-4 text-primary shrink-0" />191, Akrampur Industrial Estate, Unnao - 209862, Uttar Pradesh, India</p>{["0515-3505329", "9936794816", "9936794805", "9936794868"].map((number) => <a key={number} href={`tel:${number}`} className="flex gap-2"><Phone className="w-4 h-4 text-primary" />{number}</a>)}</div>}
              {activeContactFolder === "associate" && <p className="flex gap-2"><MapPin className="w-4 h-4 text-primary shrink-0" />53, Akrampur Industrial Estate, Unnao - 209862, Uttar Pradesh, India</p>}
              {activeContactFolder === "distributor" && (
                <div className="grid gap-5 md:grid-cols-3">
                  <div><h4 className="font-semibold">Delhi - Okhla</h4><p className="text-sm mt-2">KBK Polymers Pvt. Ltd.<br />A-107, DDA Complex, Okhla Industrial Area Phase 2</p><p className="mt-2 flex gap-2 text-sm"><Phone className="w-4 h-4 text-primary" />+91 11 26384242 / 4343</p><p className="mt-1 flex gap-2 text-sm"><Mail className="w-4 h-4 text-primary" />polyrib@rediffmail.com</p></div>
                  <div><h4 className="font-semibold">Maharashtra - Bhiwandi</h4><p className="text-sm mt-2">KBK Polymers Pvt. Ltd.<br />B-37, 38 Paresh Complex, Village Kalher, Bhiwandi - 421302, Maharashtra</p><p className="mt-2 flex gap-2 text-sm"><Phone className="w-4 h-4 text-primary" />02522-276225 / +91 7738060656</p><p className="mt-1 flex gap-2 text-sm"><Mail className="w-4 h-4 text-primary" />kbk_sachin@polyrib.com</p></div>
                  <div><h4 className="font-semibold">Gujarat - Ahmedabad</h4><p className="text-sm mt-2">KBK Polymers Pvt. Ltd.<br />National Bobin Compound, 239 Pushkar Industrial Estate, Ahmedabad - 382445, Gujarat, India</p></div>
                </div>
              )}
            </div>
          )}
        </section>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
          <aside className="lg:col-span-1">
            <div className="border border-border p-6 bg-white rounded-xl sticky top-24">
              <p className="section-label mb-3">WHY POLYRIB</p><h2 className="font-heading text-xl text-charcoal mb-4">Precision from material to finish</h2>
              <ul className="space-y-3 text-sm text-muted-foreground">{["Application-driven material selection", "Precision machining to your drawings", "Custom & batch manufacturing", "ISO 9001 certified quality assurance", "Technical datasheets for all materials"].map((item) => <li key={item} className="flex items-start gap-2"><span className="text-primary">-</span>{item}</li>)}</ul>
            </div>
          </aside>
          <div className="lg:col-span-2 min-w-0">{activeTab === "quote" ? <QuoteRequestForm /> : <DrawingRequestForm />}</div>
        </div>
      </div>
    </div>
  );
}
