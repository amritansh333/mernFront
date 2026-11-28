import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Menu, Search, ShieldCheck, PenLine, Download } from "lucide-react";

import MachineSidebar from "@/components/machine-components/MachineSidebar";
import HeroSection from "@/components/machine-components/HeroSection";
import ApplicationsSection from "@/components/machine-components/ApplicationsSection";
import SpecificationsSection from "@/components/machine-components/SpecificationsSection";
import ProductCardsSection from "@/components/machine-components/ProductCardsSection";
import LoadingState from "@/components/machine-components/LoadingState";
import EmptyState from "@/components/machine-components/EmptyState";
import { BrochureModal } from "@/components/brochure";
import { buildMachineComponentBreadcrumbs } from "@/lib/machineComponentBreadcrumbs";
import type { BrochureProductContext } from "@/components/brochure/types";
import CuttingBoardApplicationsSection from "@/components/machine-components/CuttingBoardApplicationsSection";
import PadsAdvantagesSection from "@/components/machine-components/PadsAdvantagesSection";
import IndustriesSection from "@/components/machine-components/IndustriesSection";
import useFooterAwareSticky from "@/hooks/useFooterAwareSticky";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

import SidebarSearch from "@/components/machine-components/SidebarSearch";

import { useMachineComponents } from "@/hooks/useMachineComponents";
import { getMachineComponentSubcategory } from "@/lib/machineComponentApi";

import type {
  MachineComponentDownload,
  MachineComponentMaterial,
  MachineComponentValue,
} from "@/types/machineComponent";

const WHATSAPP_NUMBER = "919936794816";

const WHATSAPP_MESSAGE =
  "Hello Polyrib Team, I would like to know more about your products and services.";

const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  WHATSAPP_MESSAGE,
)}`;

interface SubcategoryProduct {
  name: string;
  slug: string;
  path: string;
  image: string;
  description: string[];
  keyFeatures: string[];
}

interface SubcategoryPageData {
  name: string;
  slug: string;
  path: string;
  image: string;

  heroTitle: string;
  heroSubtitle: string;

  description: string[];

  applications: string[];

  technicalCharacteristics: string[];

  specifications: Record<string, MachineComponentValue>;

  downloads: MachineComponentDownload[];

  products: SubcategoryProduct[];
  materials?: MachineComponentMaterial[];
}

// ============================================================
// RIPLA CUTTING BOARD - SOURCE TABLE DATA
// ============================================================

const materialUsesTable = [
  {
    material: "Ripla Kaylon",
    uses: "Very High hardness boards for On-bridge and roller type cutting installation. Universal, especially on roller-cutting presses.",
    cuttingMaterial: "Textile synthetics and other soft materials",
  },
  {
    material: "Ripla Cutrite",
    uses: "Cutting board for manual cuts, e.g. in Pattern Departments.",
    cuttingMaterial: "—",
  },
  {
    material: "Ripla HIH",
    uses: "Most Versatile Board of high strength, high hardness and low impact for multiple applications.",
    cuttingMaterial:
      "Leather, leather fibre material, paper cardboard articles (round with inner bore for envelopes), shoe uppers and specially suitable for safety footwear and hand cutting. Also suitable for Textile and Components Industries.",
  },
  {
    material: "Ripla HIK",
    uses: "Multi-purpose high quality Boards with high impact strength, low bending and warpage.",
    cuttingMaterial:
      "Leather, soft materials, shoe industry. Its application is most for bag cutting and fashion Shoe Upper.",
  },
  {
    material: "Ripla Hitech",
    uses: "Higher life, high quality, high impact strength, high hardness board. Perfect substitute for any imported board.",
    cuttingMaterial:
      "Cutting boards for swing arm cutting machines. Leather, insole materials for high pressure application and specially used for Gloves Cutting Machine.",
  },
  {
    material: "Ripla KET",
    uses: "Cutting board for universal use; also as one-way cutting board of 3–12 mm thickness.",
    cuttingMaterial:
      "Textiles, felts, fleeces, foam plastic, leather, insole materials, rubber, foils and other soft materials.",
  },
] as const;

const technicalSpecificationsTable = {
  headers: [
    "Cutting Boards",
    "Test Method",
    "Unit",
    "Ripla Cutrite",
    "Ripla HIK",
    "Ripla Hitech",
    "Ripla HIH",
    "Ripla KET",
    "Ripla Kaylon",
  ],
  rows: [
    {
      parameter: "Shore Hardness D 3 sec.",
      testMethod: "ISO 868",
      unit: "",
      values: ["63", "70", "74", "75", "70", "82"],
    },
    {
      parameter: "Notched Impact Strength 23°C",
      testMethod: "ISO 179",
      unit: "ml/mm²",
      values: [">50", "15", "6", "9", "9", "6"],
    },
    {
      parameter: "Modulus of elasticity in flexion",
      testMethod: "ISO 527-1",
      unit: "N/mm²",
      values: ["900", "950", "1100", "1300", "1300", "3500"],
    },
    {
      parameter: "Elongation at break",
      testMethod: "ISO 527-1",
      unit: "%",
      values: [">100", ">100", ">50", ">100", ">100", ">50"],
    },
    {
      parameter: "Use",
      testMethod: "",
      unit: "",
      values: [
        "For manual cuts, e.g. in Pattern Departments",
        "Boards with High impact strength, low bending and warpage",
        "High Durability, high impact strength, high hardness board",
        "High strength, High hardness Boards with low impact for multiple applications.",
        "Versatile Boards - also as one-way cutting board of 3–12 mm thickness",
        "Very High hardness boards for On-bridge and roller type cutting presses",
      ],
    },
    {
      parameter: "Industry",
      testMethod: "",
      unit: "",
      values: [
        "—",
        "Leather",
        "Leather",
        "Leather, Cardboard, Paper, Textile",
        "Textile, Leather, Rubber, Foam, Plastic",
        "Textile",
      ],
    },
  ],
} as const;

const industryData: Record<string, string[]> = {
  "polyrib-strips": [
    "Mining",
    "Ports and Stockyards",
    "Cement",
    "Steel",
    "Power Generation",
    "Quarrying",
    "Aggregate Processing",
  ],

  "chopping-board": [
    "Footwear & Leather",
    "Automotive",
    "Textiles & Garments",
    "Furniture & Upholstery",
    "Rubber & Gaskets",
    "Packaging & Paper",
    "Foam & Mattress",
    "Industrial Components",
    "Thermoplastic Processing",
  ],

  pop: [
    "Heavy Equipment",
    "Construction",
    "Power",
    "Oil & Gas",
    "Shipping",
    "Logistics",
  ],
};

// ============================================================
// MATERIAL / USES TABLE
// ============================================================

function MaterialUsesTable() {
  return (
    <section className="border-t border-divider px-4 py-12 sm:px-6 lg:px-8 xl:px-10">
      <div className="mx-auto max-w-[1400px]">
        <div className="mb-6">
          <div className="mb-3 inline-flex items-center border border-[#A9D8EB] bg-[#F5FBFE] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#258FC0] rounded-xl">
            MATERIAL &amp; APPLICATIONS
          </div>

          <h2 className="text-2xl font-bold tracking-tight text-[#082B49] sm:text-3xl">
            Material &amp; Uses
          </h2>

          <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground sm:text-base">
            Ripla cutting board grades are available for different cutting
            applications, materials and machine requirements.
          </p>
        </div>

        {/* Horizontal scrolling is intentional on small screens so the
            complete table remains readable without shrinking the text. */}
        <div className="overflow-hidden rounded-xl border border-[#D9E4EA] bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] border-collapse text-left">
              <thead>
                <tr className="bg-[#21678E] text-white">
                  <th className="w-[19%] border-r border-white/20 px-5 py-4 text-sm font-semibold">
                    Material
                  </th>
                  <th className="w-[38%] border-r border-white/20 px-5 py-4 text-sm font-semibold">
                    Uses
                  </th>
                  <th className="w-[43%] px-5 py-4 text-sm font-semibold">
                    Cutting Material
                  </th>
                </tr>
              </thead>

              <tbody>
                {materialUsesTable.map((row, index) => (
                  <tr
                    key={row.material}
                    className={index % 2 === 0 ? "bg-white" : "bg-[#F7FAFC]"}
                  >
                    <td className="border-r border-t border-[#D9E4EA] px-5 py-5 align-top text-sm font-semibold text-[#0B3B5D]">
                      {row.material}
                    </td>

                    <td className="border-r border-t border-[#D9E4EA] px-5 py-5 align-top text-sm leading-6 text-[#425466]">
                      {row.uses}
                    </td>

                    <td className="border-t border-[#D9E4EA] px-5 py-5 align-top text-sm leading-6 text-[#425466]">
                      {row.cuttingMaterial}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile hint */}
          <div className="border-t border-[#D9E4EA] bg-[#F7FAFC] px-4 py-2 text-center text-xs text-muted-foreground sm:hidden">
            Swipe horizontally to view the complete table
          </div>
        </div>
      </div>
    </section>
  );
}

// ============================================================
// PCCLEAR - PRODUCTION PROGRAM
// ============================================================

const pcClearProductionProgram = [
  {
    thickness: "1.2",
    sheet: "Yes",
    roll: "Yes",
    embossed: "Yes",
  },
  {
    thickness: "1.5",
    sheet: "Yes",
    roll: "Yes",
    embossed: "Yes",
  },
  {
    thickness: "1.75",
    sheet: "Yes",
    roll: "Yes",
    embossed: "Yes",
  },
  {
    thickness: "2",
    sheet: "Yes",
    roll: "Yes",
    embossed: "Yes",
  },
  {
    thickness: "2.25",
    sheet: "Yes",
    roll: "Yes",
    embossed: "Yes",
  },
  {
    thickness: "2.5",
    sheet: "Yes",
    roll: "Yes",
    embossed: "Yes",
  },
  {
    thickness: "2.75",
    sheet: "Yes",
    roll: "Yes",
    embossed: "Yes",
  },
  {
    thickness: "3",
    sheet: "Yes",
    roll: "Yes",
    embossed: "Yes",
  },
  {
    thickness: "3.25",
    sheet: "Yes",
    roll: "Yes",
    embossed: "Yes",
  },
  {
    thickness: "3.5",
    sheet: "Yes",
    roll: "Yes",
    embossed: "Yes",
  },
  {
    thickness: "3.75",
    sheet: "Yes",
    roll: "Yes",
    embossed: "Yes",
  },
  {
    thickness: "4",
    sheet: "Yes",
    roll: "Yes",
    embossed: "Yes",
  },
  {
    thickness: "4.25",
    sheet: "Yes",
    roll: "",
    embossed: "Yes",
  },
  {
    thickness: "4.5",
    sheet: "Yes",
    roll: "",
    embossed: "Yes",
  },
  {
    thickness: "4.75",
    sheet: "Yes",
    roll: "",
    embossed: "Yes",
  },
  {
    thickness: "5",
    sheet: "Yes",
    roll: "",
    embossed: "Yes",
  },
  {
    thickness: "5.75",
    sheet: "Yes",
    roll: "",
    embossed: "",
  },
  {
    thickness: "6",
    sheet: "Yes",
    roll: "",
    embossed: "",
  },
  {
    thickness: "8",
    sheet: "Yes",
    roll: "",
    embossed: "",
  },
  {
    thickness: "10",
    sheet: "Yes",
    roll: "",
    embossed: "",
  },
  {
    thickness: "12",
    sheet: "Yes",
    roll: "",
    embossed: "",
  },
] as const;

function PCClearProductionProgram() {
  return (
    <section className="border-t border-divider px-4 py-12 sm:px-6 lg:px-8 xl:px-10">
      <div className="mx-auto max-w-[1400px]">
        <div className="mb-6">
          <div className="mb-3 inline-flex items-center border border-[#A9D8EB] bg-[#F5FBFE] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#258FC0] rounded-xl">
            PRODUCTION PROGRAM
          </div>

          <h2 className="text-2xl font-bold tracking-tight text-[#082B49] sm:text-3xl">
            PCClear Production Program
          </h2>

          <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground sm:text-base">
            Available PCClear thicknesses and production formats.
          </p>
        </div>

        <div className="overflow-hidden rounded-xl border border-[#D9E4EA] bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] border-collapse text-left">
              <thead>
                <tr className="bg-[#21678E] text-white">
                  <th className="w-[25%] border-r border-white/20 px-5 py-3 text-sm font-semibold">
                    Thickness (mm)
                  </th>

                  <th className="w-[25%] border-r border-white/20 px-5 py-3 text-sm font-semibold text-center">
                    Sheet
                  </th>

                  <th className="w-[25%] border-r border-white/20 px-5 py-3 text-sm font-semibold text-center">
                    Roll
                  </th>

                  <th className="w-[25%] px-5 py-3 text-sm font-semibold text-center">
                    Embossed
                  </th>
                </tr>
              </thead>

              <tbody>
                {pcClearProductionProgram.map((row, index) => (
                  <tr
                    key={row.thickness}
                    className={index % 2 === 0 ? "bg-white" : "bg-[#F7FAFC]"}
                  >
                    <td className="border-r border-t border-[#D9E4EA] px-5 py-2.5 text-sm font-semibold text-[#0B3B5D]">
                      {row.thickness}
                    </td>

                    <td className="border-r border-t border-[#D9E4EA] px-5 py-2.5 text-center text-sm text-[#425466]">
                      {row.sheet}
                    </td>

                    <td className="border-r border-t border-[#D9E4EA] px-5 py-2.5 text-center text-sm text-[#425466]">
                      {row.roll}
                    </td>

                    <td className="border-t border-[#D9E4EA] px-5 py-2.5 text-center text-sm text-[#425466]">
                      {row.embossed}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="border-t border-[#D9E4EA] bg-[#F7FAFC] px-4 py-2 text-center text-xs text-muted-foreground sm:hidden">
            Swipe horizontally to view the complete production program
          </div>
        </div>
      </div>
    </section>
  );
}

// ============================================================
// PCCLEAR - TECHNICAL DATA SHEET
// ============================================================

const pcClearTechnicalData = [
  {
    category: "GENERAL",
    rows: [
      {
        property: "Density",
        method: "ISO 1183",
        unit: "g/cm³",
        value: "1.2",
      },
      {
        property: "Light Transmission (Depending on Thickness)",
        method: "ASTM D 1003",
        unit: "%",
        value: "81 - 90",
      },
      {
        property: "Light Transmission",
        method: "ISO 489",
        unit: "%",
        value: "1,585",
      },
    ],
  },
  {
    category: "MECHANICAL",
    rows: [
      {
        property: "Tensile Strength at yield",
        method: "ISO 527-2",
        unit: "MPa",
        value: "63",
      },
      {
        property: "Tensile Modulus",
        method: "ISO 527-2",
        unit: "MPa",
        value: "2300",
      },
      {
        property: "Elongation at break",
        method: "ISO 527-2",
        unit: "%",
        value: ">100",
      },
      {
        property: "Elongation at yield",
        method: "ISO 527-2",
        unit: "%",
        value: "6",
      },
      {
        property: "Flexural Modulus",
        method: "ISO 178",
        unit: "MPa",
        value: "2330",
      },
      {
        property: "Charpy Un-notched",
        method: "ISO 179",
        unit: "kJ/m²",
        value: "Not Break",
      },
      {
        property: "Izod Impact notched",
        method: "ISO 180a",
        unit: "kJ/m²",
        value: ">65",
      },
    ],
  },
  {
    category: "THERMAL",
    rows: [
      {
        property: "Temp of deflection (HDT) Under load of 1.8MPa",
        method: "ISO 75-1",
        unit: "°C",
        value: "130",
      },
      {
        property: "Vicat softening temp (50°C/h 50N)",
        method: "ISO 306",
        unit: "°C",
        value: "144",
      },
      {
        property: "Thermal conductivity",
        method: "DIN52612",
        unit: "W/m × °C",
        value: "0.2",
      },
      {
        property: "Coefficient of linear thermal expansion 0-50°C",
        method: "ISO 11359",
        unit: "mm/(m × 1/°C)",
        value: "0.070",
      },
      {
        property: "GWFI (Glow-Wire flammability index)",
        method: "IEC60695-2",
        unit: "°C",
        value: "900",
      },
    ],
  },
  {
    category: "ELECTRICAL",
    rows: [
      {
        property: "Volume Resistivity",
        method: "IEC 60093",
        unit: "Ω × cm",
        value: "3 × 10¹⁴",
      },
      {
        property: "Surface resistivity, dry",
        method: "IEC 60093",
        unit: "Ω",
        value: "6 × 10¹⁵",
      },
      {
        property: "Dissipation Factor 1MHz",
        method: "IEC 60250",
        unit: "",
        value: "0.009",
      },
      {
        property: "Dissipation Factor 100Hz",
        method: "IEC 60250",
        unit: "",
        value: "0.0006",
      },
    ],
  },
] as const;

function PCClearTechnicalDataSheet() {
  return (
    <section className="border-t border-divider px-4 py-12 sm:px-6 lg:px-8 xl:px-10">
      <div className="mx-auto max-w-[1400px]">
        <div className="mb-6">
          <div className="mb-3 inline-flex items-center border border-[#A9D8EB] bg-primary/10 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#258FC0] rounded-xl">
            TECHNICAL DATA
          </div>

          <h2 className="text-2xl font-bold tracking-tight text-[#082B49] sm:text-3xl">
            PCClear Technical Data Sheet
          </h2>

          <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground sm:text-base">
            Technical properties and test data for PCClear material.
          </p>
        </div>

        <div className="overflow-hidden rounded-xl border border-gray bg-white shadow-sm">
          <div className="overflow-x-auto rounded-xl">
            <table className="w-full min-w-[900px] border-collapse text-left">
              <thead>
                <tr className="bg-[#21678E] text-white">
                  <th className="w-[40%] border-r border-white/20 px-5 py-3 text-sm font-semibold">
                    General Properties
                  </th>

                  <th className="w-[23%] border-r border-white/20 px-5 py-3 text-sm font-semibold">
                    Method
                  </th>

                  <th className="w-[17%] border-r border-white/20 px-5 py-3 text-sm font-semibold">
                    Units
                  </th>

                  <th className="w-[20%] px-5 py-3 text-sm font-semibold">
                    Value
                  </th>
                </tr>
              </thead>

              <tbody>
                {pcClearTechnicalData.map((section) => (
                  <>
                    <tr key={`${section.category}-heading`}>
                      <td
                        colSpan={4}
                        className="border-t border-[#D9E4EA] bg-[#F7FAFC] px-5 py-2 text-xs font-bold uppercase tracking-wide text-black"
                      >
                        {section.category}
                      </td>
                    </tr>

                    {section.rows.map((row, index) => (
                      <tr
                        key={`${section.category}-${row.property}`}
                        className={
                          index % 2 === 0 ? "bg-[#2E91C4]" : "bg-[#3198CA]"
                        }
                      >
                        <td className="border-r border-t border-white/40 px-5 py-2 text-sm font-medium text-white">
                          {row.property}
                        </td>

                        <td className="border-r border-t border-white/40 px-5 py-2 text-sm text-white">
                          {row.method}
                        </td>

                        <td className="border-r border-t border-white/40 px-5 py-2 text-sm text-white">
                          {row.unit || "—"}
                        </td>

                        <td className="border-t border-white/40 px-5 py-2 text-sm font-medium text-white">
                          {row.value}
                        </td>
                      </tr>
                    ))}
                  </>
                ))}
              </tbody>
            </table>
          </div>

          <div className="border-t border-[#D9E4EA] bg-[#F7FAFC] px-4 py-2 text-center text-xs text-muted-foreground sm:hidden">
            Swipe horizontally to view the complete technical data sheet
          </div>
        </div>
      </div>
    </section>
  );
}

// ============================================================
// TECHNICAL SPECIFICATIONS TABLE
// ============================================================

function TechnicalSpecificationsTable() {
  const { headers, rows } = technicalSpecificationsTable;

  return (
    <section className="border-t border-divider px-4 py-12 sm:px-6 lg:px-8 xl:px-10">
      <div className="mx-auto max-w-[1400px]">
        <div className="mb-6">
          <div className="mb-3 inline-flex items-center border border-[#A9D8EB] bg-primary/10 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#258FC0] rounded-xl">
            TECHNICAL SPECIFICATIONS
          </div>

          <h2 className="text-2xl font-bold tracking-tight text-[#082B49] sm:text-3xl">
            Technical Specifications
          </h2>

          <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground sm:text-base">
            Technical data for the different Ripla cutting board grades.
          </p>
        </div>

        <div className="overflow-hidden rounded-xl border border-[#D9E4EA] bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1250px] border-collapse text-left">
              <thead>
                <tr className="bg-[#21678E] text-white">
                  {headers.map((header, index) => (
                    <th
                      key={header}
                      className={[
                        "px-4 py-4 text-sm font-semibold",
                        index !== headers.length - 1
                          ? "border-r border-white/20"
                          : "",
                        index === 0 ? "sticky left-0 z-10 bg-[#21678E]" : "",
                      ].join(" ")}
                    >
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {rows.map((row, rowIndex) => (
                  <tr
                    key={row.parameter}
                    className={rowIndex % 2 === 0 ? "bg-white" : "bg-[#F7FAFC]"}
                  >
                    {/* Sticky first column makes the table easier to use
                        on mobile while horizontally scrolling. */}
                    <td
                      className={[
                        "sticky left-0 z-[1] min-w-[210px] border-r border-t border-[#D9E4EA] px-4 py-4 align-top text-sm font-semibold text-[#0B3B5D]",
                        rowIndex % 2 === 0 ? "bg-white" : "bg-[#F7FAFC]",
                      ].join(" ")}
                    >
                      {row.parameter}
                    </td>

                    <td className="min-w-[120px] border-r border-t border-[#D9E4EA] px-4 py-4 align-top text-sm text-[#425466]">
                      {row.testMethod || "—"}
                    </td>

                    <td className="min-w-[100px] border-r border-t border-[#D9E4EA] px-4 py-4 align-top text-sm text-[#425466]">
                      {row.unit || "—"}
                    </td>

                    {row.values.map((value, valueIndex) => (
                      <td
                        key={`${row.parameter}-${headers[valueIndex + 3]}`}
                        className={[
                          "min-w-[145px] border-t border-[#D9E4EA] px-4 py-4 align-top text-sm leading-6 text-[#425466]",
                          valueIndex < row.values.length - 1 ? "border-r" : "",
                        ].join(" ")}
                      >
                        {value}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile hint */}
          <div className="border-t border-[#D9E4EA] bg-[#F7FAFC] px-4 py-2 text-center text-xs text-muted-foreground sm:hidden">
            Swipe horizontally to view all Ripla grades
          </div>
        </div>

        <p className="mt-4 text-xs leading-5 text-muted-foreground">
          The data is provided purely for information and shall not be regarded
          as binding unless expressly agreed in a contract of sale.
        </p>
      </div>
    </section>
  );
}

// ============================================================
// RIPLA CUTTING BOARD - APPLICATIONS & DIRECTIONS
// ============================================================

const riplaMachineApplications = [
  "Swing-arm cutting machines",
  "Bridge cutting machines",
  "Travelling head cutting machines",
  "Roller and bridge type cutting installations",
] as const;

const riplaSoftMaterials = [
  "Leather, leather fibre material",
  "Insole material, rubber",
  "Gaskets",
  "Textiles, felt, fleece",
  "Foam plastics, upholstery material",
  "Paper, cardboard, carton",
  "Foils",
  "Thermoplastic materials",
] as const;

export default function MachineComponentSubcategoryPage() {
  const location = useLocation();

  const { machineData, selectedSlug, setSelectedSlug, loading, error } =
    useMachineComponents();
  const navigate = useNavigate();

  const subcategory = useMemo(() => {
    const segments = location.pathname.split("/").filter(Boolean);

    // /products/category/subcategory
    return segments[2] ?? "";
  }, [location.pathname]);

  const [subcategoryData, setSubcategoryData] =
    useState<SubcategoryPageData | null>(null);

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [search, setSearch] = useState("");

  const filteredCount = Object.values(machineData?.products ?? {}).filter(
    (product) => product.name.toLowerCase().includes(search.toLowerCase()),
  ).length;

  const [pageLoading, setPageLoading] = useState(true);

  // Brochure modal state for brochure-based product cards on brochure subcategories
  const [isBrochureOpen, setIsBrochureOpen] = useState(false);
  const [brochureProductContext, setBrochureProductContext] =
    useState<BrochureProductContext>({
      currentRoute: `${location.pathname}${location.search}${location.hash}`,
    });

  const { bottomOffset: footerBottomOffset, visible: stickyCtasVisible } =
    useFooterAwareSticky();

  useEffect(() => {
    if (!subcategory) return;

    setPageLoading(true);

    getMachineComponentSubcategory(subcategory)
      .then((data) => {
        setSubcategoryData(data);
      })
      .catch((err) => {
        console.error("Failed to load subcategory", err);
        setSubcategoryData(null);
      })
      .finally(() => {
        setPageLoading(false);
      });
  }, [subcategory]);

  useEffect(() => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });

    setIsDrawerOpen(false);
    setIsSearchOpen(false);
  }, [location.pathname]);

  if (loading || pageLoading) {
    return <LoadingState />;
  }

  if (error) {
    return <EmptyState title="Unable to load page" message={error} />;
  }

  if (!subcategoryData) {
    return (
      <EmptyState
        title="Subcategory not found"
        message="No information available."
      />
    );
  }

  const materialNames = (subcategoryData.materials ?? [])
    .map((material) => material.name?.trim() ?? "")
    .filter(Boolean);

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
    <main className="min-h-screen bg-white pt-16 pb-24" style={pageTexture}>
      <div className="flex min-h-[calc(100vh-4rem)]">
        <div className="hidden w-72 shrink-0 lg:block xl:w-80">
          <div className="sticky top-16 h-[calc(100vh-4rem)]">
            <MachineSidebar
              sidebar={machineData?.sidebar}
              products={machineData?.products}
              selectedSlug={selectedSlug}
              setSelectedSlug={setSelectedSlug}
              search={search}
              setSearch={setSearch}
            />
          </div>
        </div>

        <section className="min-w-0 flex-1">
          <div className="sticky top-16 z-20 border-b border-divider px-4 py-3 lg:hidden backdrop-blur-md">
            {/* ================= TABLET ================= */}
            <div className="hidden sm:flex items-center justify-between">
              {/* Explore */}

              <Sheet open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
                <SheetTrigger asChild>
                  <Button
                    variant="outline"
                    className="h-11 px-5 whitespace-nowrap border-[#A9D8EB] hover:border-[#A9D8EB] rounded-xl"
                  >
                    <Menu className="mr-2 h-4 w-4" />
                    Explore Our Range
                  </Button>
                </SheetTrigger>

                <SheetContent
                  side="left"
                  className="w-[88vw] max-w-sm p-0"
                  onOpenAutoFocus={(e) => e.preventDefault()}
                >
                  <SheetHeader className="sr-only">
                    <SheetTitle>Machine Components Navigation</SheetTitle>
                  </SheetHeader>

                  <MachineSidebar
                    sidebar={machineData?.sidebar}
                    products={machineData?.products}
                    selectedSlug={selectedSlug}
                    setSelectedSlug={setSelectedSlug}
                    search={search}
                    setSearch={setSearch}
                  />
                </SheetContent>
              </Sheet>

              {/* Search */}

              <Sheet open={isSearchOpen} onOpenChange={setIsSearchOpen}>
                <SheetTrigger asChild>
                  <Button
                    variant="outline"
                    className="h-11 px-5 whitespace-nowrap border-[#A9D8EB] hover:border-[#A9D8EB] rounded-xl"
                  >
                    <Search className="mr-2 h-4 w-4" />
                    Search Products
                  </Button>
                </SheetTrigger>

                <SheetContent side="top">
                  <SheetHeader className="mb-4">
                    <SheetTitle>Search Products</SheetTitle>
                  </SheetHeader>

                  <SidebarSearch
                    value={search}
                    onChange={setSearch}
                    totalProducts={filteredCount}
                    onSearch={() => {
                      setIsSearchOpen(false);
                      setIsDrawerOpen(true);
                    }}
                  />
                </SheetContent>
              </Sheet>
            </div>

            {/* ================= MOBILE L + MOBILE M ================= */}

            <div className="hidden min-[360px]:flex sm:hidden items-center gap-2">
              {/* Explore */}

              <Sheet open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
                <SheetTrigger asChild>
                  <Button
                    variant="outline"
                    className="
                      h-8
                      flex-1
                      min-w-0
                      justify-center
                      border-[#A9D8EB]
                      px-2
                      text-[13px]
                      hover:border-[#A9D8EB]
                      rounded-xl
                    "
                  >
                    <Menu className="mr-1 h-3 w-3" />
                    Explore Our Range
                  </Button>
                </SheetTrigger>

                <SheetContent
                  side="left"
                  className="w-[88vw] max-w-sm p-0"
                  onOpenAutoFocus={(e) => e.preventDefault()}
                >
                  <SheetHeader className="sr-only">
                    <SheetTitle>Machine Components Navigation</SheetTitle>
                  </SheetHeader>

                  <MachineSidebar
                    sidebar={machineData?.sidebar}
                    products={machineData?.products}
                    selectedSlug={selectedSlug}
                    setSelectedSlug={setSelectedSlug}
                    search={search}
                    setSearch={setSearch}
                  />
                </SheetContent>
              </Sheet>
              {/* Search */}

              <Sheet open={isSearchOpen} onOpenChange={setIsSearchOpen}>
                <SheetTrigger asChild>
                  <Button
                    variant="outline"
                    className="
                      h-8
                      flex-1
                      min-w-0
                      justify-center
                      border-[#A9D8EB]
                      px-2
                      text-[13px]
                      hover:border-[#A9D8EB]
                      rounded-xl
                    "
                  >
                    <Search className="mr-1 h-3 w-3" />
                    Search Products
                  </Button>
                </SheetTrigger>

                <SheetContent side="top">
                  <SheetHeader className="mb-4">
                    <SheetTitle>Search Products</SheetTitle>

                    <SheetDescription>
                      Search Thermoplastics Engineered Products.
                    </SheetDescription>
                  </SheetHeader>

                  <SidebarSearch
                    value={search}
                    onChange={setSearch}
                    totalProducts={filteredCount}
                    onSearch={() => {
                      setIsSearchOpen(false);
                      setIsDrawerOpen(true);
                    }}
                  />
                </SheetContent>
              </Sheet>
            </div>

            {/* ================= MOBILE S (keep existing behaviour) ================= */}

            <div className="flex min-[360px]:hidden items-center gap-1">
              <Sheet open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
                <SheetTrigger asChild>
                  <Button
                    variant="outline"
                    className="
                      h-8
                      flex-1
                      min-w-0
                      text-[13px]
                      justify-center
                      border-[#A9D8EB]
                      hover:border-[#A9D8EB]
                      rounded-xl
                    "
                  >
                    <Menu className="mr-1 h-3 w-3" />
                    Explore Our Range
                  </Button>
                </SheetTrigger>

                <SheetContent
                  side="left"
                  className="w-[88vw] max-w-sm p-0"
                  onOpenAutoFocus={(e) => e.preventDefault()}
                >
                  <SheetHeader className="sr-only">
                    <SheetTitle>Machine Components Navigation</SheetTitle>
                  </SheetHeader>

                  <MachineSidebar
                    sidebar={machineData?.sidebar}
                    products={machineData?.products}
                    selectedSlug={selectedSlug}
                    setSelectedSlug={setSelectedSlug}
                    search={search}
                    setSearch={setSearch}
                  />
                </SheetContent>
              </Sheet>

              <Sheet open={isSearchOpen} onOpenChange={setIsSearchOpen}>
                <SheetTrigger asChild>
                  <Button
                    variant="outline"
                    size="icon"
                    className="
                      h-8
                      flex-1
                      min-w-0
                      justify-center
                      border-[#A9D8EB]
                      px-2
                      text-[13px]
                      hover:border-[#A9D8EB]
                      rounded-xl
                    "
                  >
                    <Search className="h-1 w-1" />
                    Search
                  </Button>
                </SheetTrigger>

                <SheetContent side="top">
                  <SheetHeader className="mb-4">
                    <SheetTitle>Search Products</SheetTitle>

                    <SheetDescription>
                      Search Thermoplastics Engineered Products.
                    </SheetDescription>
                  </SheetHeader>

                  <SidebarSearch
                    value={search}
                    onChange={setSearch}
                    totalProducts={filteredCount}
                    onSearch={() => {
                      setIsSearchOpen(false);
                      setIsDrawerOpen(true);
                    }}
                  />
                </SheetContent>
              </Sheet>
            </div>
          </div>

          <div id="downloads" className="scroll-mt-24">
            <HeroSection
              title={subcategoryData.heroTitle || subcategoryData.name}
              description={subcategoryData.description}
              image={subcategoryData.image}
              imageSlug={subcategoryData.slug || subcategory}
              features={subcategoryData.technicalCharacteristics}
              downloads={subcategoryData.downloads}
              materials={subcategoryData.materials ?? []}
              showActionButtons
            />
          </div>

          <SpecificationsSection
            specifications={subcategoryData.specifications}
          />

          {/* ============================================================
    RIPLA CUTTING BOARD TABLES
    Only displayed on the Cutting Board subcategory.
    ============================================================ */}
          {subcategory === "cutting-board" && (
            <>
              <MaterialUsesTable />
              <TechnicalSpecificationsTable />
              <CuttingBoardApplicationsSection />
            </>
          )}

          {subcategory === "pads" && <PadsAdvantagesSection />}

          {/* ============================================================
    PCCLEAR - VACUUM FORMED PLASTIC PARTS
    Production Program + Technical Data Sheet
    ============================================================ */}
          {subcategory === "vacuum-formed-plastic-parts" && (
            <>
              <PCClearProductionProgram />
              <PCClearTechnicalDataSheet />
            </>
          )}

          {/* Product-specific industries */}
          {industryData[subcategory] && (
            <IndustriesSection industries={industryData[subcategory]} />
          )}

          <ApplicationsSection applications={subcategoryData.applications} />

          {/* Brochure modal used for Ripla cards on Cutting Board subcategory */}
          <BrochureModal
            open={isBrochureOpen}
            onOpenChange={setIsBrochureOpen}
            productContext={brochureProductContext}
          />

          {
            // For Cutting Board and Chopping Board, intercept clicks on Ripla products
            // and open the existing BrochureModal.
            subcategory === "cutting-board" ||
            subcategory === "chopping-board" ||
            subcategory === "pop" ||
            subcategory === "pads" ? (
              <ProductCardsSection
                products={subcategoryData.products}
                shouldUseCustomClick={(p) => {
                  const slug = (p?.slug || "").toLowerCase();
                  // Brochure flow for RIPLA (cutting boards) and CUTRITE (chopping boards)
                  return slug.includes("ripla") || slug.includes("cutrite");
                }}
                onCardClick={(p) => {
                  const productSlug = p.slug || "";

                  const breadcrumbs = buildMachineComponentBreadcrumbs(
                    machineData,
                    productSlug,
                    location.pathname,
                  )
                    .map((b) => b.label)
                    .filter((l) => l && l !== "Home");

                  const currentRoute = `${location.pathname}${location.search}${location.hash}`;

                  const canonical = machineData?.products?.[productSlug];

                  const canonicalId =
                    canonical?._id ||
                    (canonical as unknown as { id?: string })?.id ||
                    undefined;

                  if (typeof p.path === "string") {
                    navigate(p.path);
                  }

                  setBrochureProductContext({
                    productId: canonicalId,
                    productSlug,
                    productName: p.name,
                    breadcrumbLabels:
                      breadcrumbs.length > 0 ? breadcrumbs : [p.name || ""],
                    currentRoute,
                  });

                  setIsBrochureOpen(true);
                }}
              />
            ) : (
              <ProductCardsSection products={subcategoryData.products} />
            )
          }
        </section>
      </div>

      {/* ---------------- STICKY MACHINE COMPONENT CTAs ---------------- */}
      <div
        className="fixed inset-x-0 z-[60] border-t border-white/30 px-3 pb-[calc(env(safe-area-inset-bottom)+0.65rem)] pt-3 shadow-[0_-8px_28px_rgba(31,127,168,0.12)] backdrop-blur-md transition-[bottom] duration-200"
        style={{
          bottom: footerBottomOffset,
          opacity: stickyCtasVisible ? 1 : 0,
          pointerEvents: stickyCtasVisible ? "auto" : "none",
          visibility: stickyCtasVisible ? "visible" : "hidden",
        }}
        role="region"
        aria-label="Product actions"
      >
        <div className="mx-auto grid w-full max-w-7xl grid-cols-3 gap-2 sm:gap-3">
          {/* Request Quote */}
          <Link
            to="/contact"
            className="group inline-flex h-12 w-full items-center justify-center gap-1.5 rounded-xl border border-[#279ECE] bg-gradient-to-r from-[#279ECE] to-[#1F7FA8] px-2 text-center text-xs font-semibold text-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md hover:shadow-[#279ECE]/20 active:scale-[0.99] sm:text-sm"
          >
            <span>Request a Quote</span>
            <PenLine className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:rotate-[-8deg]" />
          </Link>

          {/* Datasheet / Downloads */}
          <a
            href="#downloads"
            onClick={(event) => {
              event.preventDefault();
              document.getElementById("downloads")?.scrollIntoView({
                behavior: "smooth",
                block: "center",
              });
            }}
            className="group inline-flex h-12 w-full items-center justify-center gap-1.5 rounded-xl border border-[#279ECE] bg-white/80 px-2 text-center text-xs font-semibold text-[#1F7FA8] shadow-sm backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-white hover:shadow-md active:scale-[0.99] sm:text-sm"
          >
            <span>Download Datasheet</span>
            <Download className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:translate-y-0.5" />
          </a>

          {/* Chat on WhatsApp */}
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat with Polyrib on WhatsApp"
            className="group inline-flex h-12 w-full items-center justify-center gap-1.5 rounded-xl border border-[#25D366] bg-gradient-to-r from-[#25D366] to-[#128C7E] px-2 text-center text-xs font-semibold text-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md hover:shadow-[#25D366]/25 active:scale-[0.99] sm:text-sm"
          >
            <span>Chat on WhatsApp</span>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:scale-110"
              aria-hidden="true"
            >
              <path d="M20.52 3.48A11.8 11.8 0 0 0 12.1 0C5.55.0.22 5.32.22 11.88c0 2.1.55 4.15 1.6 5.96L0 24l6.34-1.66a11.85 11.85 0 0 0 5.75 1.47h.01c6.55 0 11.88-5.33 11.88-11.89 0-3.17-1.24-6.15-3.46-8.44ZM12.1 21.78a9.88 9.88 0 0 1-5.03-1.37l-.36-.22-3.76.98 1-3.66-.24-.38a9.85 9.85 0 0 1-1.51-5.25c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.12 1.03 6.99 2.9a9.83 9.83 0 0 1 2.9 7c0 5.46-4.44 9.89-9.9 9.89Zm5.43-7.4c-.3-.15-1.77-.87-2.04-.97-.28-.1-.48-.15-.68.15-.2.3-.77.97-.94 1.17-.17.2-.35.23-.65.08-.3-.15-1.27-.47-2.42-1.5-.9-.8-1.5-1.8-1.67-2.1-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2 0-.38-.05-.52-.15-.15-.65-1.56-.89-2.14-.1-.58-.5-.5-.52-.5h-.45c-.2 0-.52.08-.8.38-.28.3-1.05 1.02-1.05 2.5s1.08 2.9 1.23 3.1c.15.2 2.12 3.23 5.13 4.53.72.31 1.28.5 1.72.64.72.23 1.38.2 1.9.12.57-.08 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.08-.12-.27-.2-.57-.35Z" />
            </svg>
          </a>
        </div>
      </div>
    </main>
  );
}
