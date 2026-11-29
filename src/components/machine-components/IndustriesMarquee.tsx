import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Building2,
  Car,
  FlaskConical,
  Utensils,
  Cog,
  Truck,
  HeartPulse,
  Pickaxe,
  Factory,
  Waves,
  Warehouse,
  Boxes,
  Plane,
  Sprout,
  PaintbrushVertical,
  Droplets,
  Package,
  FileText,
  Zap,
} from "lucide-react";

import type { MachineComponentIndustry } from "@/types/machineComponent";

interface IndustriesMarqueeProps {
  industries?: MachineComponentIndustry[];
}

const industryIconMap: Record<string, React.ElementType> = {
  aerospace: Plane,
  "agro-processing": Sprout,
  automotive: Car,
  "build-construction": Building2,
  cement: Factory,
  chemical: FlaskConical,
  "food-beverage": Utensils,
  "heavy-equipment": Cog,
  "iron-steel": Factory,
  leather: PaintbrushVertical,
  marine: Waves,
  "material-handling": Truck,
  medical: HeartPulse,
  mining: Pickaxe,
  "oil-gas": Droplets,
  packaging: Package,
  "pulp-paper": FileText,
  signage: PaintbrushVertical,
  "sports-recreation": Zap,
  transportation: Truck,
  "water-waste-water": Waves,
};

function getIndustryIcon(slug: string) {
  return industryIconMap[slug?.toLowerCase()] || Boxes;
}

export default function IndustriesMarquee({
  industries = [],
}: IndustriesMarqueeProps) {
  if (!industries.length) return null;

  const IndustryCard = ({
    industry,
    duplicate = false,
  }: {
    industry: MachineComponentIndustry;
    duplicate?: boolean;
  }) => {
    const Icon = getIndustryIcon(industry.slug);

    const content = (
      <>
        <span className="machine-industry-icon">
          <Icon className="h-5 w-5" />
        </span>

        <span className="machine-industry-name">{industry.name}</span>

        <span className="machine-industry-arrow">
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </>
    );

    if (duplicate) {
      return (
        <div
          key={`duplicate-${industry._id}`}
          className="machine-industry-card"
        >
          {content}
        </div>
      );
    }

    return (
      <Link
        key={industry._id}
        to={industry.path || `/industries/${industry.slug}`}
        className="machine-industry-card"
        aria-label={`Explore ${industry.name} industry`}
      >
        {content}
      </Link>
    );
  };

  return (
    <section className="mb-4 px-6 py-6 sm:p-10 bg-transparent">
      {/* Badge */}
      <div className="inline-flex items-center gap-2 rounded-sm border border-[#279ECE]/20 bg-[#279ECE]/10 px-3 py-1.5 mb-3 rounded-xl">
        <Building2 className="h-3.5 w-3.5 text-[#276A96]" />

        <span className="text-[10px] font-bold uppercase tracking-widest text-[#276A96]">
          Industries
        </span>
      </div>

      {/* Heading */}
      <h2 className="mb-4 text-2xl font-bold text-[#0F2A3D]">
        Related Industries
      </h2>

      {/* Marquee */}
      <div className="machine-industries-marquee">
        <div className="machine-industries-track">
          {/* Original Group */}
          <div className="machine-industries-group">
            {industries.map((industry) => (
              <IndustryCard key={industry._id} industry={industry} />
            ))}
          </div>

          {/* Duplicate Group */}
          <div className="machine-industries-group" aria-hidden="true">
            {industries.map((industry) => (
              <IndustryCard
                key={`duplicate-${industry._id}`}
                industry={industry}
                duplicate
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
