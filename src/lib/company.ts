export const COMPANY_INFO = {
  name: "Surbhi Constructions Pvt. Ltd.",
  shortName: "Surbhi Constructions",
  brandMarkName: "SURBHI CONSTRUCTION",
  tagline: "Building Quality. Creating Trust.",
  subTagline: "Builders & Engineers • Solapur & Maharashtra",
  establishedYear: 2020,
  yearsExperienceLabel: "6+ Years",
  establishedBadge: "ESTD. 2020 — 6+ Years of Engineering Excellence",
  phone: "+91 91759 42589",
  phoneHref: "tel:+919175942589",
  whatsappUrl:
    "https://wa.me/919175942589?text=Hello%20Surbhi%20Constructions%2C%20I%20would%20like%20to%20inquire%20about%20a%20construction%20project.",
  email: "surbhiconstruction555@gmail.com",
  emailHref: "mailto:surbhiconstruction555@gmail.com",
  instagramHandle: "@surbhiconstruction555",
  instagramUrl: "https://www.instagram.com/surbhiconstruction555/",
  address: "KMC Complex, In Front of Pangal School, Solapur - 413005, Maharashtra",
  shortAddress: "KMC Complex, In Front of Pangal School, Solapur - 413005",
  operatingHours: "Mon - Sat: 9:00 AM - 7:00 PM",
  sundayNote: "Sunday: Scheduled Site Supervision Only",
  mapEmbedUrl:
    "https://maps.google.com/maps?q=17.6687008,75.9107233%20(Surbhi%20Constructions%20Solapur)&t=&z=17&ie=UTF8&iwloc=&output=embed",
  mapExternalUrl:
    "https://www.google.com/maps/search/?api=1&query=17.6687008,75.9107233",
  logoPath: "/images/logo.jpg",
} as const;

export const HERO_STATS = [
  {
    id: "projects",
    value: 250,
    suffix: "+",
    label: "Projects Completed",
    sub: "Across Residential & Commercial",
  },
  {
    id: "experience",
    value: 6,
    suffix: "+",
    label: "Years of Excellence",
    sub: "ESTD. 2020 • Solapur & Maharashtra",
  },
  {
    id: "clients",
    value: 450,
    suffix: "+",
    label: "Clients Served",
    sub: "Delighted Families & Corporates",
  },
  {
    id: "satisfaction",
    value: 98,
    suffix: "%",
    label: "Client Satisfaction",
    sub: "5-Year Structural Warranty",
  },
] as const;

export const TRUST_STANDARDS = [
  { label: "BIS & NBC Code Compliant", detail: "Seismic-Safe RCC Detailing" },
  { label: "Grade-53 & Fe-550D Steel", detail: "Lab-Tested Batching & Cubes" },
  { label: "Zero-Accident HSE Culture", detail: "Daily Site Safety Audits" },
  { label: "5-Year Structural Warranty", detail: "Itemized Fixed-Price BOQ" },
] as const;

export const SERVICES_LIST = [
  {
    id: "residential",
    number: "01",
    title: "Residential Construction",
    category: "RESIDENTIAL" as const,
    description:
      "Custom luxury villas, contemporary duplexes, gated communities, and multi-storey apartment buildings built with bespoke finishes and ergonomic structural planning.",
    points: [
      "Custom Villa Architecture",
      "Multi-Unit Residential Towers",
      "Vastu-Compliant Spatial Planning",
    ],
  },
  {
    id: "commercial",
    number: "02",
    title: "Commercial Construction",
    category: "COMMERCIAL" as const,
    description:
      "State-of-the-art office towers, retail shopping centers, hospitality developments, and commercial hubs engineered for maximum functional efficiency and footfall endurance.",
    points: [
      "Corporate Complexes & Offices",
      "Retail & Shopping Plazas",
      "High-Speed Elevator Core Structures",
    ],
  },
  {
    id: "industrial",
    number: "03",
    title: "Industrial Construction",
    category: "INDUSTRIAL" as const,
    description:
      "Heavy-duty pre-engineered building (PEB) sheds, manufacturing plants, automated logistics warehouses, cold storage facilities, and heavy equipment flooring.",
    points: [
      "PEB Steel Warehouse Sheds",
      "Laser Screed VNA Flooring",
      "Factory Foundations & Crane Girders",
    ],
  },
  {
    id: "renovation",
    number: "04",
    title: "Renovation & Remodeling",
    category: "RESIDENTIAL" as const,
    description:
      "Transforming aging, inefficient properties into modern, energy-efficient spaces with structural retrofitting, architectural re-facings, and complete layout modernization.",
    points: [
      "Structural Strengthening & Jacketing",
      "Facade Modernization & Glazing",
      "Floor Extensions & Space Optimization",
    ],
  },
  {
    id: "civil",
    number: "05",
    title: "Civil Works",
    category: "INFRASTRUCTURE" as const,
    description:
      "Extensive earthmoving, deep pile foundations, concrete road networks, stormwater drainage systems, boundary retention walls, and municipal utility conduits.",
    points: [
      "Deep Foundation Piling & Rafts",
      "Industrial Concrete Pavements",
      "Retaining Walls & Earthwork Excavation",
    ],
  },
  {
    id: "structural",
    number: "06",
    title: "Structural Work",
    category: "INFRASTRUCTURE" as const,
    description:
      "Seismic-zone compliant RCC framed structures, advanced post-tensioning slabs, heavy structural steel fabrication, and crane gantry girder erection.",
    points: [
      "RCC Columns, Beams & Shear Walls",
      "Certified Structural Steel Erection",
      "Seismic Analysis & Load Audits",
    ],
  },
  {
    id: "interior",
    number: "07",
    title: "Interior & Finishing Work",
    category: "RESIDENTIAL" as const,
    description:
      "Turnkey interior architectural fit-outs, designer gypsum ceilings, acoustic wall paneling, Italian marble & vitrified flooring, and integrated MEP electrical/plumbing work.",
    points: [
      "High-End Flooring & Wall Finishes",
      "False Ceiling & Smart Lighting",
      "Complete MEP Infrastructure",
    ],
  },
  {
    id: "management",
    number: "08",
    title: "Project Management (PMC)",
    category: "COMMERCIAL" as const,
    description:
      "Comprehensive turnkey supervision, material testing laboratory audits, vendor procurement, computerized scheduling, and site safety governance.",
    points: [
      "Rigorous Quality Assurance (QA/QC)",
      "Daily Progress Reporting & Cost Control",
      "Statutory Approvals & Liaisoning",
    ],
  },
] as const;

export const WHY_CHOOSE_US = [
  {
    title: "Quality Construction",
    description:
      "We mandate Grade-53 cement, Fe-550D TMT steel bars, laser-tested aggregate, and batching plant laboratory certified concrete cubes on every single pour.",
    tag: "BIS & Lab-Tested Materials",
  },
  {
    title: "Experienced Team",
    description:
      "Our engineering cadre includes veteran structural consultants, site project managers, architectural planners, and trained HSE safety officers.",
    tag: "Certified Civil Specialists",
  },
  {
    title: "Timely Completion",
    description:
      "We deploy critical path method (CPM) scheduling and weekly client milestone audits with live tracker visibility to guarantee prompt occupancy.",
    tag: "On-Time Handover Guarantee",
  },
  {
    title: "Transparent Pricing",
    description:
      "Itemized Bill of Quantities (BOQ) with transparent brand specifications and zero hidden surprises or mid-construction price escalations.",
    tag: "Fixed-Cost Contract",
  },
  {
    title: "Safety First",
    description:
      "Zero-accident culture enforced through mandatory PPE gear, scaffold safety harness netting, daily site safety briefings, and strict NBC guidelines.",
    tag: "Zero-Accident Benchmark",
  },
  {
    title: "Customer Satisfaction",
    description:
      "Over 98% client satisfaction and referrals, dedicated single-point project engineers, and comprehensive 5-year structural warranty support.",
    tag: "5-Year Structural Warranty",
  },
] as const;

export const HOW_WE_BUILD_STEPS = [
  {
    step: "01",
    title: "Consultation & Site Audit",
    description:
      "In-depth review of client goals, site visit across Solapur & Maharashtra, soil bearing capacity assessment, budget alignment, and zoning checks.",
    deliverable: "Initial Feasibility & Project Charter",
  },
  {
    step: "02",
    title: "Planning & 3D Elevation",
    description:
      "Architectural 2D floor plans, 3D exterior visualization, structural RCC & MEP schematics, and municipal sanction documentation.",
    deliverable: "Approved Blueprints & 3D Views",
  },
  {
    step: "03",
    title: "Itemized BOQ & Contract",
    description:
      "Exhaustive itemized costing covering steel tonnage, concrete grade, finishing brands, labor schedules, and fixed milestone billing.",
    deliverable: "Fixed-Price Contract & Schedule",
  },
  {
    step: "04",
    title: "Civil Execution & Live Tracking",
    description:
      "Excavation, foundation, RCC superstructure, masonry, MEP rough-ins, and facade finishing—backed by real-time Project Code updates.",
    deliverable: "Weekly Site Logs & Photo Updates",
  },
  {
    step: "05",
    title: "QA/QC & Handover Warranty",
    description:
      "Cube strength verification, plumbing pressure tests, final walkthrough, as-built drawings, and activation of our 5-year structural warranty.",
    deliverable: "Keys-in-Hand & 5-Year Warranty",
  },
] as const;

export const FAQS_LIST = [
  {
    question: "What types of construction do you undertake?",
    answer:
      "Surbhi Constructions Pvt. Ltd. undertakes turnkey residential construction (luxury villas, bungalows, duplexes, apartments), commercial complexes and retail spaces, industrial PEB sheds and warehouses, as well as civil infrastructure, structural retrofitting, and architectural interior fit-outs.",
  },
  {
    question: "Do you provide complete turnkey construction services?",
    answer:
      "Yes. We specialize in end-to-end Turnkey EPC execution—from soil testing, 2D/3D architectural elevation design, and municipal approvals to excavation, RCC superstructure, MEP (electrical, plumbing, fire safety), interior finishing, and final handover.",
  },
  {
    question: "How can I request a detailed construction estimate?",
    answer:
      "You can use our interactive Construction Cost Estimator on this website to lock an instant budget range, submit our online quote form with optional site plans/PDFs, or call our engineering desk directly at +91 91759 42589. We provide an itemized BOQ within 48 to 72 hours after site inspection.",
  },
  {
    question: "What locations do you serve?",
    answer:
      "Headquartered in Solapur (KMC Complex, In Front of Pangal School, Solapur - 413005), Surbhi Constructions Pvt. Ltd. actively executes residential, commercial, and civil projects across Solapur city, Solapur district, Pune, Kolhapur, Pandharpur, Barshi, and wider Maharashtra. Large commercial and industrial PEB contracts are executed statewide.",
  },
  {
    question: "How long does construction normally take?",
    answer:
      "Custom residential villas (2,400–5,000 sq.ft.) typically complete in 9 to 14 months including turnkey finishing. Industrial PEB warehouses complete in 6 to 9 months, and multi-storey commercial complexes span 16 to 24 months under milestone-tracked schedules.",
  },
  {
    question: "How does the Client Project Progress Tracker work?",
    answer:
      "Every active client build is assigned a unique Project Code (such as SC-2026-042). Enter your code on our /track page anytime to inspect real-time progress across Foundation, Structure, MEP, Finishing, and Handover along with engineer field notes and site photographs.",
  },
] as const;
