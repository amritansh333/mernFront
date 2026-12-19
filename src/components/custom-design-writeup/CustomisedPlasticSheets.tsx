import React, { useState } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowRight, Factory, MoveRight, Sparkles } from "lucide-react";
import semiFinishedProductsImage from "@/assets/sheets.webp";
import manufacturingFacilityImage from "@/assets/manufacturing-facility.webp";
import precisionCuttingImage from "@/assets/precision-cutting.webp";
import bandSawCuttingImage from "@/assets/band-saw-cutting.webp";
import precisionPlanningImage from "@/assets/precision-planning.webp";
import surfaceFinishingImage from "@/assets/surface-finishing.webp";
import preDrillingAndMillingImage from "@/assets/pre-drilling-and-milling.webp";
import "./CustomisedPlasticSheets.css";

const materials = ["PP", "HDPE", "UHMWPE", "ABS", "PC"];

type ProcessingCapability = {
  number: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
};

const processingCapabilities: ProcessingCapability[] = [
  {
    number: "01",
    title: "Precision Cutting",
    description:
      "Accurate panel and circular saw cutting for application-specific dimensions.",
    image: precisionCuttingImage,
    imageAlt: "Precision cutting of a plastic sheet",
  },
  {
    number: "02",
    title: "Band Saw Cutting",
    description:
      "Specialised cutting capabilities for thick plastic sheet sections.",
    image: bandSawCuttingImage,
    imageAlt: "Band saw cutting equipment in use",
  },
  {
    number: "03",
    title: "Precision Planing",
    description:
      "Uniform and parallel surfaces to achieve consistent dimensional accuracy.",
    image: precisionPlanningImage,
    imageAlt: "Precision planning equipment processing a plastic sheet",
  },
  {
    number: "04",
    title: "Surface Finishing",
    description:
      "Professional surface finishing and edge preparation for a clean final finish.",
    image: surfaceFinishingImage,
    imageAlt: "Surface finishing of a manufactured plastic component",
  },
  {
    number: "05",
    title: "Pre-Drilling & Milling",
    description:
      "Pre-drilled and pre-milled sheets manufactured according to your drawings.",
    image: preDrillingAndMillingImage,
    imageAlt: "Pre-drilling and milling of a plastic sheet",
  },
];

const specificationItems = [
  { id: "length", label: "Custom Length", shortLabel: "L" },
  { id: "width", label: "Custom Width", shortLabel: "W" },
  { id: "thickness", label: "Thickness Tolerance", shortLabel: "T" },
  { id: "surface", label: "Surface Requirements", shortLabel: "S" },
] as const;

type SpecificationId = (typeof specificationItems)[number]["id"];

const reveal = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0 },
};

function ProductSheetVisual() {
  const reduceMotion = useReducedMotion();
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 110, damping: 22 });
  const smoothY = useSpring(pointerY, { stiffness: 110, damping: 22 });
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-2.5, 2.5]);
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [2.5, -2.5]);

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reduceMotion || event.pointerType !== "mouse") return;

    const bounds = event.currentTarget.getBoundingClientRect();
    pointerX.set((event.clientX - bounds.left) / bounds.width - 0.5);
    pointerY.set((event.clientY - bounds.top) / bounds.height - 0.5);
  };

  const resetPointer = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  return (
    <motion.div
      className="cs-product-visual"
      initial={reduceMotion ? false : { opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetPointer}
    >
      <div className="cs-product-visual__caption">
        <span>Custom sheet presentation</span>
        <span>Polyrib / 01</span>
      </div>

      <motion.div
        className="cs-product-visual__stage"
        style={reduceMotion ? undefined : { rotateX, rotateY }}
      >
        <div className="cs-product-visual__image">
          <img
            src={semiFinishedProductsImage}
            alt="Stacked thermoplastic sheets showing multiple material layers"
          />
        </div>

        <motion.div
          className="cs-product-visual__dimension cs-product-visual__dimension--length"
          initial={reduceMotion ? false : { scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 0.45, duration: 0.65 }}
        >
          <span>Length</span>
        </motion.div>

        <motion.div
          className="cs-product-visual__dimension cs-product-visual__dimension--width"
          initial={reduceMotion ? false : { scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={{ delay: 0.58, duration: 0.65 }}
        >
          <span>Width</span>
        </motion.div>

        <div className="cs-product-visual__thickness">
          <i aria-hidden="true" />
          <span>Visible thickness</span>
        </div>
      </motion.div>

      <div className="cs-product-visual__footer">
        <span>Raw material</span>
        <ArrowRight aria-hidden="true" />
        <strong>Application-specific form</strong>
      </div>
    </motion.div>
  );
}

function ProcessingCard({
  item,
  index,
}: {
  item: ProcessingCapability;
  index: number;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.article
      className={`cs-process-card cs-process-card--${index + 1}`}
      variants={reveal}
      initial={reduceMotion ? false : "hidden"}
      whileInView="visible"
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.55, delay: reduceMotion ? 0 : index * 0.07 }}
    >
      <div className="cs-process-card__visual">
        <span className="cs-process-card__number">{item.number}</span>
        <img src={item.image} alt={item.imageAlt} loading="lazy" />
        <span className="cs-process-card__overlay" aria-hidden="true" />
      </div>

      <div className="cs-process-card__copy">
        <h4>{item.title}</h4>
        <p>{item.description}</p>
      </div>

      <span className="cs-process-card__link" aria-hidden="true">
        <MoveRight />
      </span>
    </motion.article>
  );
}

function SpecificationWorkspace() {
  const [activeSpecification, setActiveSpecification] =
    useState<SpecificationId | null>(null);
  const reduceMotion = useReducedMotion();

  const activate = (id: SpecificationId) => setActiveSpecification(id);
  const deactivate = () => setActiveSpecification(null);

  return (
    <div className="cs-spec-workspace">
      <div className="cs-spec-stage">
        <div
          className={`cs-spec-sheet ${
            activeSpecification ? `is-${activeSpecification}` : ""
          }`}
        >
          <div className="cs-spec-sheet__top">
            <span className="cs-spec-sheet__grain" aria-hidden="true" />
            <span className="cs-spec-sheet__mark">POLYRIB</span>
          </div>
          <div className="cs-spec-sheet__edge" aria-hidden="true" />
          <div className="cs-spec-sheet__side" aria-hidden="true" />
        </div>

        <motion.span
          className={`cs-spec-dimension cs-spec-dimension--length ${
            activeSpecification === "length" ? "is-active" : ""
          }`}
          initial={reduceMotion ? false : { scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.65 }}
        >
          <span>Length</span>
        </motion.span>

        <motion.span
          className={`cs-spec-dimension cs-spec-dimension--width ${
            activeSpecification === "width" ? "is-active" : ""
          }`}
          initial={reduceMotion ? false : { scaleY: 0 }}
          whileInView={{ scaleY: 1 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.65, delay: 0.12 }}
        >
          <span>Width</span>
        </motion.span>

        <span
          className={`cs-spec-thickness ${
            activeSpecification === "thickness" ? "is-active" : ""
          }`}
        >
          Thickness
        </span>

        <span
          className={`cs-spec-surface ${
            activeSpecification === "surface" ? "is-active" : ""
          }`}
        >
          Surface
        </span>

        <div
          className="cs-spec-controls"
          role="group"
          aria-label="Specification details"
        >
          {specificationItems.map((item) => (
            <button
              type="button"
              key={item.id}
              className={`cs-spec-control cs-spec-control--${item.id} ${
                activeSpecification === item.id ? "is-active" : ""
              }`}
              aria-pressed={activeSpecification === item.id}
              onMouseEnter={() => activate(item.id)}
              onMouseLeave={deactivate}
              onFocus={() => activate(item.id)}
              onBlur={deactivate}
              onClick={() =>
                setActiveSpecification((current) =>
                  current === item.id ? null : item.id,
                )
              }
            >
              <span>{item.shortLabel}</span>
              {item.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

const CustomisedPlasticSheets: React.FC = () => {
  const reduceMotion = useReducedMotion();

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
    <section
      style={pageTexture}
      className="min-h-screen bg-white customised-sheets-page"
      aria-labelledby="custom-sheets-heading"
    >
      <div className="cs-container">
        <section
          className="cs-introduction"
          aria-labelledby="custom-sheets-heading"
        >
          <motion.div
            className="cs-introduction__copy"
            initial={reduceMotion ? false : "hidden"}
            animate="visible"
            variants={{
              hidden: { opacity: 0 },
              visible: {
                opacity: 1,
                transition: { staggerChildren: reduceMotion ? 0 : 0.1 },
              },
            }}
          >
            <motion.div className="cs-eyebrow" variants={reveal}>
              <span aria-hidden="true" />
              Custom Engineering Solutions
            </motion.div>

            <motion.h2 id="custom-sheets-heading" variants={reveal}>
              Customised Plastic <span>Sheets</span>
            </motion.h2>

            <motion.p variants={reveal}>
              At Polyrib, we manufacture and process customised plastic sheets
              designed to meet exact industrial requirements. With decades of
              expertise in thermoplastic extrusion, we offer
              precision-engineered solutions in PP, HDPE, UHMWPE, ABS, and PC
              sheets, tailored to your specifications.
            </motion.p>

            <motion.div className="cs-materials" variants={reveal}>
              <span>Materials</span>
              <div>
                {materials.map((material, index) => (
                  <motion.span
                    key={material}
                    initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      delay: reduceMotion ? 0 : 0.4 + index * 0.06,
                    }}
                    tabIndex={0}
                  >
                    {material}
                  </motion.span>
                ))}
              </div>
            </motion.div>
          </motion.div>

          <ProductSheetVisual />
        </section>

        <div className="cs-storyline" aria-label="Custom manufacturing process">
          <span>Raw material</span>
          <i aria-hidden="true" />
          <span>Precision processing</span>
          <i aria-hidden="true" />
          <span>Custom dimensions</span>
          <i aria-hidden="true" />
          <strong>Ready to use</strong>
        </div>

        <section className="cs-processing" aria-labelledby="processing-heading">
          <motion.div
            className="cs-section-heading"
            initial={reduceMotion ? false : "hidden"}
            whileInView="visible"
            viewport={{ once: true, amount: 0.5 }}
            variants={reveal}
            transition={{ duration: 0.55 }}
          >
            <div>
              <span>01 / PROCESSING</span>
              <h3 id="processing-heading">Precision Processing</h3>
            </div>
            <p>
              Through advanced cutting and finishing infrastructure, sheets are
              scaled accurately to required dimensions and tolerances.
            </p>
          </motion.div>

          <div className="cs-process-grid">
            {processingCapabilities.map((item, index) => (
              <ProcessingCard key={item.number} item={item} index={index} />
            ))}
          </div>
        </section>

        <motion.section
          className="cs-large-feature"
          aria-labelledby="large-sheet-heading"
          initial={reduceMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.65 }}
        >
          <div className="cs-large-feature__content">
            <span>Large-dimension processing</span>
            <h3 id="large-sheet-heading">
              Large-dimension and heavy-gauge sheets are processed with
              millimeter-level accuracy to ensure dimensional stability and
              clean finishes.
            </h3>
          </div>

          <div className="cs-large-feature__image">
            <img
              src={manufacturingFacilityImage}
              alt="Industrial manufacturing facility with precision processing equipment"
            />
            <div className="cs-large-feature__measure" aria-hidden="true">
              <i />
              <span>Dimension guide</span>
            </div>
            <div className="cs-large-feature__scan" aria-hidden="true" />
          </div>
        </motion.section>

        <section
          className="cs-specification"
          aria-labelledby="specification-heading"
        >
          <motion.div
            className="cs-specification__heading"
            initial={reduceMotion ? false : "hidden"}
            whileInView="visible"
            viewport={{ once: true, amount: 0.5 }}
            variants={reveal}
            transition={{ duration: 0.55 }}
          >
            <span>02 / SPECIFICATION</span>
            <h3 id="specification-heading">Made to Specification.</h3>
            <p>
              We deliver sheets cut to custom length, width, thickness
              tolerance, and surface requirements — ready for fabrication and
              installation. Both film-extruded and calendared sheets can be
              supplied in exact formats as specified.
            </p>
          </motion.div>

          <SpecificationWorkspace />
        </section>

        <motion.section
          className="cs-close"
          aria-labelledby="ready-heading"
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.55 }}
        >
          <div className="cs-close__icon" aria-hidden="true">
            <Factory />
            <Sparkles />
          </div>
          <div>
            <span>Ready-to-use semi-finished materials</span>
            <h3 id="ready-heading">
              By providing ready-to-use semi-finished materials, Polyrib helps
              reduce machining time, minimise wastage, and improve overall
              fabrication efficiency.
            </h3>
          </div>
          <MoveRight className="cs-close__arrow" aria-hidden="true" />
        </motion.section>
      </div>
    </section>
  );
};

export default CustomisedPlasticSheets;
