import type {
  MilestoneStage,
  MilestoneStatus,
  ProjectCategory,
  ProjectStatus,
} from "@prisma/client";

export const DEFAULT_HERO_SHOWCASE = {
  id: "default",
  imageUrl: "/images/ongoing.jpg",
  projectCode: "SC-2026-042",
  statusLabel: "Live Site • 78% Complete",
  title: "Mr. Nikhik Dhanpale Multi-Tier Villa",
  subtitle: "Solapur • 4,800 Sq.Ft. G+2 Bungalow",
  consultants: "Er. Shaiban Patel & Er. Jafar Badeghar",
  consultantRole: "Project Consultants",
  caseStudyHref: "/projects/nikhik-dhanpale-modern-multi-tier-villa",
  projectsCompletedValue: "30+",
  projectsCompletedLabel: "Projects Completed",
  projectsCompletedSubtitle: "Across Residential & Commercial",
};

export interface SeedSpec {
  label: string;
  value: string;
}

export interface SeedMilestone {
  orderIndex: number;
  stageKey: MilestoneStage;
  title: string;
  status: MilestoneStatus;
  progressPercent: number;
  targetDate: string;
  completedAt: string | null;
  notes: string;
  photos: string[];
}

export interface SeedSiteUpdate {
  title: string;
  summary: string;
  engineerName: string;
  photoUrls: string[];
  loggedAt: string;
}

export interface SeedEngineer {
  id: string;
  name: string;
  designation: string;
  specialization: string | null;
  phone: string | null;
  isActive: boolean;
}

export const SEED_ENGINEERS: SeedEngineer[] = [
  {
    id: "eng-jafar-badeghar",
    name: "Er. Jafar Badeghar",
    designation: "Chief Engineer & Director",
    specialization: "Turnkey Structural & Residential Execution",
    phone: "+91 91759 42589",
    isActive: true,
  },
  {
    id: "eng-shaiban-patel",
    name: "Er. Shaiban Patel",
    designation: "Senior Site Engineer",
    specialization: "RCC Superstructure & Industrial PEB",
    phone: null,
    isActive: true,
  },
];

export interface SeedProject {
  slug: string;
  projectCode: string;
  isPublicPortfolio: boolean;
  title: string;
  category: ProjectCategory;
  subcategory: string;
  status: ProjectStatus;
  location: string;
  areaSqFt: number;
  duration: string;
  deliveryLabel: string;
  expectedHandoverDate?: string | null;
  clientName: string;
  consultants: string;
  engineerIds?: string[];
  summary: string;
  description: string;
  highlights: string[];
  specs: SeedSpec[];
  coverImage: string;
  galleryImages: string[];
  beforeImage?: string | null;
  afterImage?: string | null;
  progressPercent: number;
  featured: boolean;
  displayOrder: number;
  milestones: SeedMilestone[];
  siteUpdates: SeedSiteUpdate[];
}

export interface SeedTestimonial {
  id: string;
  clientName: string;
  designation: string;
  company: string;
  projectRef: string;
  rating: number;
  quote: string;
  featured: boolean;
  orderIndex: number;
}

export const SEED_PROJECTS: SeedProject[] = [
  {
    slug: "nikhik-dhanpale-modern-multi-tier-villa",
    projectCode: "SC-2026-042",
    isPublicPortfolio: true,
    title: "Mr. Nikhik Dhanpale Modern Multi-Tier Villa",
    category: "RESIDENTIAL",
    subcategory: "G+2 Modern Villa",
    status: "ONGOING",
    location: "Prime Residential Enclave, Solapur",
    areaSqFt: 4800,
    duration: "14 Months",
    deliveryLabel: "Ongoing Execution",
    expectedHandoverDate: "2027-03-15",
    clientName: "Mr. Nikhik Dhanpale",
    consultants: "Er. Shaiban Patel & Er. Jafar Badeghar",
    engineerIds: ["eng-jafar-badeghar", "eng-shaiban-patel"],
    summary:
      "A 3-storey contemporary luxury bungalow featuring cantilevered glass-railed balconies, natural stone facade cladding, and integrated architectural LED illumination.",
    description:
      "Engineered for Mr. Nikhik Dhanpale under a full turnkey civil and architectural contract, this G+2 modern multi-tier villa combines bold cantilevered projections with precision RCC framing. The elevation balances matte charcoal plaster planes, natural textured stone cladding, frameless toughened-glass balustrades, and recessed warm cove lighting.",
    highlights: [
      "Cantilevered RCC slab projections engineered with Fe-550D reinforcement",
      "Frameless toughened glass railings and high-wind-load sliding fenestration",
      "Integrated architectural facade LED washers and recessed profile strips",
      "Full 5-year structural warranty with documented QA/QC cube testing",
    ],
    specs: [
      { label: "Built-Up Area", value: "4,800 Sq.Ft." },
      { label: "Configuration", value: "G+2 Luxury Bungalow" },
      { label: "Structural Frame", value: "M25 Grade RCC Seismic Frame" },
      { label: "Contract Type", value: "Full Turnkey Civil & Elevation" },
      { label: "Consultants", value: "Er. Shaiban Patel & Er. Jafar Badeghar" },
    ],
    coverImage: "/images/ongoing.jpg",
    galleryImages: [
      "/images/ongoing.jpg",
      "/images/transformation-after.jpg",
      "/images/transformation-before.jpg",
    ],
    beforeImage: "/images/transformation-before.jpg",
    afterImage: "/images/transformation-after.jpg",
    progressPercent: 78,
    featured: true,
    displayOrder: 1,
    milestones: [
      {
        orderIndex: 1,
        stageKey: "FOUNDATION",
        title: "Excavation & Isolated RCC Footings",
        status: "COMPLETED",
        progressPercent: 100,
        targetDate: "2026-01-15",
        completedAt: "2026-01-12",
        notes:
          "Soil bearing capacity verified; anti-termite chemical barrier and M25 foundation footings cured cleanly.",
        photos: ["/images/transformation-before.jpg"],
      },
      {
        orderIndex: 2,
        stageKey: "STRUCTURE",
        title: "G+2 RCC Superstructure & Brick Masonry",
        status: "COMPLETED",
        progressPercent: 100,
        targetDate: "2026-05-20",
        completedAt: "2026-05-18",
        notes:
          "All three slab levels cast with batch-tested concrete; cantilevered terrace beams verified by Er. Shaiban Patel.",
        photos: ["/images/ongoing.jpg", "/images/before.jpg"],
      },
      {
        orderIndex: 3,
        stageKey: "MEP",
        title: "Concealed Electrical, Plumbing & Solar Conduits",
        status: "COMPLETED",
        progressPercent: 100,
        targetDate: "2026-08-10",
        completedAt: "2026-08-08",
        notes:
          "Hydrostatic pressure test passed at 6 bar across all bathrooms; concealed profile lighting channels routed.",
        photos: ["/images/ongoing.jpg"],
      },
      {
        orderIndex: 4,
        stageKey: "FINISHING",
        title: "Stone Cladding, Glass Railings & Architectural Paint",
        status: "IN_PROGRESS",
        progressPercent: 68,
        targetDate: "2027-01-30",
        completedAt: null,
        notes:
          "Exterior stone cladding and glass railing mounting underway; interior Italian vitrified flooring 75% laid.",
        photos: ["/images/transformation-after.jpg", "/images/ongoing.jpg"],
      },
      {
        orderIndex: 5,
        stageKey: "HANDOVER",
        title: "Final QA/QC Inspection & Keys Handover",
        status: "PENDING",
        progressPercent: 0,
        targetDate: "2027-03-15",
        completedAt: null,
        notes:
          "Scheduled final load verification, deep cleaning, as-built drawings, and 5-year warranty handover.",
        photos: [],
      },
    ],
    siteUpdates: [
      {
        title: "Facade Stone Cladding & Cove LED Testing Complete",
        summary:
          "Completed natural stone fixing along the double-height front bay and tested warm architectural LED washes with zero voltage drop.",
        engineerName: "Er. Shaiban Patel",
        photoUrls: ["/images/ongoing.jpg", "/images/transformation-after.jpg"],
        loggedAt: "2026-12-08T11:30:00.000Z",
      },
      {
        title: "Cantilever Balcony Waterproofing & Glass Balustrade Anchors",
        summary:
          "Two-coat elastomeric waterproofing membrane cured and SS-304 spigot anchors aligned on Level 1 & Level 2 balconies.",
        engineerName: "Er. Jafar Badeghar",
        photoUrls: ["/images/transformation-before.jpg"],
        loggedAt: "2026-11-18T16:15:00.000Z",
      },
    ],
  },
  {
    slug: "saif-shaikh-neoclassical-residence",
    projectCode: "SC-2024-011",
    isPublicPortfolio: true,
    title: "Adv. Saif Shaikh Neoclassical Residence",
    category: "RESIDENTIAL",
    subcategory: "Neoclassical Luxury Villa",
    status: "COMPLETED",
    location: "Royal Greens Avenue, Solapur",
    areaSqFt: 3600,
    duration: "11 Months",
    deliveryLabel: "Delivered 2024",
    clientName: "Adv. Saif Shaikh",
    consultants: "Er. Shaiban Patel & Er. Jafar Badeghar",
    engineerIds: ["eng-jafar-badeghar", "eng-shaiban-patel"],
    summary:
      "Stately classical elevation designed with fluted Roman columns, ornamental balcony jaali lattice, a grand pediment portal, and warm perimeter up-lighting.",
    description:
      "A bespoke neoclassical residence crafted with precision exterior moldings, fluted pillar capitals, custom CNC-milled balcony jaali screens, and an entry portico engineered for enduring presence. Executed end-to-end with high-durability weather-shield coatings and warm nocturnal lighting.",
    highlights: [
      "Custom fluted Roman pilasters with reinforced cornice moldings",
      "Laser-cut CNC architectural jaali panels with marine-grade finish",
      "High-thermal exterior insulation coating and damp-proof plinth",
      "Delivered on schedule in 2024 with full structural documentation",
    ],
    specs: [
      { label: "Built-Up Area", value: "3,600 Sq.Ft." },
      { label: "Architectural Style", value: "Neoclassical Luxury Villa" },
      { label: "Completion", value: "Delivered 2024" },
      { label: "Location", value: "Royal Greens Avenue, Solapur" },
      { label: "Consultants", value: "Er. Shaiban Patel & Er. Jafar Badeghar" },
    ],
    coverImage: "/images/project-saif-shaikh-villa.jpg",
    galleryImages: ["/images/project-saif-shaikh-villa.jpg"],
    progressPercent: 100,
    featured: true,
    displayOrder: 2,
    milestones: [
      {
        orderIndex: 1,
        stageKey: "FOUNDATION",
        title: "Substructure & Plinth Beam Network",
        status: "COMPLETED",
        progressPercent: 100,
        targetDate: "2024-02-01",
        completedAt: "2024-01-29",
        notes: "Completed PCC bed, isolated footings, and damp-proof plinth course.",
        photos: [],
      },
      {
        orderIndex: 2,
        stageKey: "STRUCTURE",
        title: "RCC Framed Structure & Pediment Formwork",
        status: "COMPLETED",
        progressPercent: 100,
        targetDate: "2024-05-15",
        completedAt: "2024-05-12",
        notes: "Completed custom arched portico shuttering and fluted column casting.",
        photos: [],
      },
      {
        orderIndex: 3,
        stageKey: "MEP",
        title: "Plumbing, Concealed Wiring & Lighting Grid",
        status: "COMPLETED",
        progressPercent: 100,
        targetDate: "2024-07-20",
        completedAt: "2024-07-18",
        notes: "Completed pressure tests and warm facade up-lighter circuits.",
        photos: [],
      },
      {
        orderIndex: 4,
        stageKey: "FINISHING",
        title: "Moldings, Jaali Installation & Exterior Paint",
        status: "COMPLETED",
        progressPercent: 100,
        targetDate: "2024-10-10",
        completedAt: "2024-10-08",
        notes: "Completed fine neoclassical cornices and PU-coated balcony screens.",
        photos: ["/images/project-saif-shaikh-villa.jpg"],
      },
      {
        orderIndex: 5,
        stageKey: "HANDOVER",
        title: "Final Inspection & Client Handover",
        status: "COMPLETED",
        progressPercent: 100,
        targetDate: "2024-11-15",
        completedAt: "2024-11-12",
        notes: "Successfully handed over to Adv. Saif Shaikh with 5-year structural warranty.",
        photos: ["/images/project-saif-shaikh-villa.jpg"],
      },
    ],
    siteUpdates: [
      {
        title: "Final Handover Completed",
        summary:
          "All exterior lighting, neoclassical moldings, and interior fit-outs verified and handed over.",
        engineerName: "Er. Jafar Badeghar",
        photoUrls: ["/images/project-saif-shaikh-villa.jpg"],
        loggedAt: "2024-11-12T15:00:00.000Z",
      },
    ],
  },
  {
    slug: "nagesh-padma-luxury-villa",
    projectCode: "SC-2024-014",
    isPublicPortfolio: true,
    title: "Mr. Nagesh Padma Luxury Villa",
    category: "RESIDENTIAL",
    subcategory: "3D Elevation & Contemporary Villa",
    status: "COMPLETED",
    location: "Emerald Heights District, Solapur",
    areaSqFt: 3900,
    duration: "12 Months",
    deliveryLabel: "Delivered 2024",
    clientName: "Mr. Nagesh Padma",
    consultants: "Er. Jafar Badeghar",
    engineerIds: ["eng-jafar-badeghar"],
    summary:
      "Ultra-contemporary multi-level duplex featuring intricate laser-cut floral panels, cantilevered glass terraces, integrated planter boxes, and warm timber-finish battens.",
    description:
      "Designed and constructed to seamlessly integrate biophilic terrace planters with geometric laser-cut facade screens, Mr. Nagesh Padma's residence delivers natural cross-ventilation, privacy screening, and rich evening elevation contrast.",
    highlights: [
      "Intricate geometric CNC cutwork facade screen with weatherproof coating",
      "Integrated RCC terrace planter troughs with root-barrier waterproofing",
      "Timber-textured HPL exterior louvers paired with recessed linear LEDs",
      "Zero-seepage terrace waterproofing tested via 72-hour ponding trial",
    ],
    specs: [
      { label: "Built-Up Area", value: "3,900 Sq.Ft." },
      { label: "Style", value: "Contemporary Duplex & 3D Elevation" },
      { label: "Completion", value: "Delivered 2024" },
      { label: "Consultant", value: "Er. Jafar Badeghar" },
    ],
    coverImage: "/images/project-1.jpg",
    galleryImages: ["/images/project-1.jpg"],
    progressPercent: 100,
    featured: true,
    displayOrder: 3,
    milestones: [
      {
        orderIndex: 1,
        stageKey: "FOUNDATION",
        title: "Foundation & Plinth Construction",
        status: "COMPLETED",
        progressPercent: 100,
        targetDate: "2024-01-20",
        completedAt: "2024-01-19",
        notes: "Completed deep footings and plinth protection.",
        photos: [],
      },
      {
        orderIndex: 2,
        stageKey: "STRUCTURE",
        title: "Multi-Level RCC Frame & Terrace Overhangs",
        status: "COMPLETED",
        progressPercent: 100,
        targetDate: "2024-05-10",
        completedAt: "2024-05-06",
        notes: "Structural framework and cantilevered pergola beams poured.",
        photos: [],
      },
      {
        orderIndex: 3,
        stageKey: "MEP",
        title: "MEP Rough-Ins & Planter Drip Lines",
        status: "COMPLETED",
        progressPercent: 100,
        targetDate: "2024-07-15",
        completedAt: "2024-07-12",
        notes: "Concealed electrical and terrace drainage conduits completed.",
        photos: [],
      },
      {
        orderIndex: 4,
        stageKey: "FINISHING",
        title: "CNC Cutwork Panels, HPL Louvers & Interior Fit-Out",
        status: "COMPLETED",
        progressPercent: 100,
        targetDate: "2024-10-01",
        completedAt: "2024-09-29",
        notes: "Installed floral laser-cut facade frames and glass railings.",
        photos: ["/images/project-1.jpg"],
      },
      {
        orderIndex: 5,
        stageKey: "HANDOVER",
        title: "Occupancy Handover",
        status: "COMPLETED",
        progressPercent: 100,
        targetDate: "2024-10-20",
        completedAt: "2024-10-18",
        notes: "Handed over complete turnkey villa.",
        photos: ["/images/project-1.jpg"],
      },
    ],
    siteUpdates: [
      {
        title: "Exterior Elevation & Lighting Handover",
        summary: "Completed final commissioning of facade LED washes and glass balustrade inspection.",
        engineerName: "Er. Jafar Badeghar",
        photoUrls: ["/images/project-1.jpg"],
        loggedAt: "2024-10-18T14:20:00.000Z",
      },
    ],
  },
  {
    slug: "noman-bhai-residence-scheme-a",
    projectCode: "SC-2024-018",
    isPublicPortfolio: true,
    title: "Mr. Noman Bhai Residence (Scheme A)",
    category: "RESIDENTIAL",
    subcategory: "G+1 Contemporary Residence",
    status: "COMPLETED",
    location: "Palm Grove Enclave, Solapur",
    areaSqFt: 2400,
    duration: "9 Months",
    deliveryLabel: "Delivered 2024",
    clientName: "Mr. Noman Bhai",
    consultants: "Er. Jafar Badeghar & Er. Shaiban Patel",
    engineerIds: ["eng-jafar-badeghar", "eng-shaiban-patel"],
    summary:
      "Clean modern residential architecture highlighted by patterned ceramic feature cladding, custom organic CNC cut balustrades, and modern automated gate design.",
    description:
      "Built for Mr. Noman Bhai on a compact urban plot, Scheme A maximizes daylight, covered parking efficiency, and crisp exterior proportions using patterned ceramic facade tiles and custom powder-coated balustrades.",
    highlights: [
      "Optimized 2,400 sq.ft. G+1 spatial planning with spacious double-height stairwell",
      "Weather-resistant patterned ceramic cladding and textured plaster finish",
      "Custom organic CNC cut balcony screens with automated perimeter gate",
    ],
    specs: [
      { label: "Built-Up Area", value: "2,400 Sq.Ft." },
      { label: "Configuration", value: "G+1 Urban Residence" },
      { label: "Completion", value: "Delivered 2024" },
      { label: "Consultants", value: "Er. Jafar Badeghar & Er. Shaiban Patel" },
    ],
    coverImage: "/images/project-noman-bhai-1.jpg",
    galleryImages: [
      "/images/project-noman-bhai-1.jpg",
      "/images/project-noman-bhai-2.jpg",
    ],
    progressPercent: 100,
    featured: false,
    displayOrder: 4,
    milestones: [
      {
        orderIndex: 1,
        stageKey: "FOUNDATION",
        title: "Footings & Plinth",
        status: "COMPLETED",
        progressPercent: 100,
        targetDate: "2024-02-15",
        completedAt: "2024-02-14",
        notes: "Completed foundation grid.",
        photos: [],
      },
      {
        orderIndex: 2,
        stageKey: "STRUCTURE",
        title: "G+1 RCC Superstructure",
        status: "COMPLETED",
        progressPercent: 100,
        targetDate: "2024-05-01",
        completedAt: "2024-04-28",
        notes: "Completed slab casting and brick infill.",
        photos: [],
      },
      {
        orderIndex: 3,
        stageKey: "MEP",
        title: "Electrical & Plumbing Infrastructure",
        status: "COMPLETED",
        progressPercent: 100,
        targetDate: "2024-06-20",
        completedAt: "2024-06-19",
        notes: "Completed wiring and plumbing pressure verification.",
        photos: [],
      },
      {
        orderIndex: 4,
        stageKey: "FINISHING",
        title: "Ceramic Cladding & CNC Railings",
        status: "COMPLETED",
        progressPercent: 100,
        targetDate: "2024-08-25",
        completedAt: "2024-08-22",
        notes: "Completed external tile cladding and gate automation.",
        photos: ["/images/project-noman-bhai-1.jpg"],
      },
      {
        orderIndex: 5,
        stageKey: "HANDOVER",
        title: "Keys Handover",
        status: "COMPLETED",
        progressPercent: 100,
        targetDate: "2024-09-15",
        completedAt: "2024-09-12",
        notes: "Project delivered cleanly within 9-month schedule.",
        photos: ["/images/project-noman-bhai-1.jpg"],
      },
    ],
    siteUpdates: [],
  },
  {
    slug: "noman-bhai-modern-villa-scheme-b",
    projectCode: "SC-2024-019",
    isPublicPortfolio: true,
    title: "Mr. Noman Bhai Modern Villa (Scheme B)",
    category: "RESIDENTIAL",
    subcategory: "3D Elevation & Facade Concept",
    status: "COMPLETED",
    location: "Palm Grove Enclave, Solapur",
    areaSqFt: 2400,
    duration: "3D Visualization & Design",
    deliveryLabel: "3D Visualization",
    clientName: "Mr. Noman Bhai",
    consultants: "Er. Jafar Badeghar & Er. Shaiban Patel",
    engineerIds: ["eng-jafar-badeghar", "eng-shaiban-patel"],
    summary:
      "Architectural alternate design concept featuring earthy cappuccino hues, vertical wooden louvers, minimalist steel vertical balustrades, and warm stone cladding accents.",
    description:
      "Created as an architectural 3D elevation option for Mr. Noman Bhai, Scheme B emphasizes warm vertical rhythm using timber-tone battens, slim vertical steel railings, and subtle stone-cladding accents for low-maintenance timeless curb appeal.",
    highlights: [
      "Photorealistic BIM & 3D exterior architectural visualization",
      "Earthy cappuccino palette balanced with vertical wooden louvers",
      "Minimalist mild-steel vertical bar balustrades for unobstructed airflow",
    ],
    specs: [
      { label: "Plot / Built-Up Area", value: "2,400 Sq.Ft." },
      { label: "Deliverable", value: "3D Elevation & Facade Engineering" },
      { label: "Consultants", value: "Er. Jafar Badeghar & Er. Shaiban Patel" },
    ],
    coverImage: "/images/project-noman-bhai-2.jpg",
    galleryImages: [
      "/images/project-noman-bhai-2.jpg",
      "/images/project-noman-bhai-1.jpg",
    ],
    progressPercent: 100,
    featured: false,
    displayOrder: 5,
    milestones: [],
    siteUpdates: [],
  },
  {
    slug: "nexus-tower-commercial-headquarters",
    projectCode: "SC-2025-027",
    isPublicPortfolio: true,
    title: "Nexus Tower Commercial Headquarters",
    category: "COMMERCIAL",
    subcategory: "Commercial Tower",
    status: "COMPLETED",
    location: "Commercial Growth Corridor, Maharashtra",
    areaSqFt: 350000,
    duration: "22 Months",
    deliveryLabel: "Delivered 2025",
    clientName: "Nexus Corporate Developers Ltd.",
    consultants: "Surbhi Chief Structural Engineering Division",
    engineerIds: ["eng-jafar-badeghar", "eng-shaiban-patel"],
    summary:
      "High-performance Grade-A corporate complex featuring unitized high-spec acoustic double-glazed curtain walls, seismic RCC frame core, and landscaped civic plaza.",
    description:
      "Nexus Tower stands as a landmark commercial development built around an earthquake-resistant shear-wall core, post-tensioned open floor plates, double-glazed solar-control curtain walls, and integrated multi-level basement parking.",
    highlights: [
      "Unitized acoustic double-glazed curtain wall for thermal efficiency",
      "Seismic-zone compliant RCC core with high-speed elevator shafts",
      "Full fire-fighting riser network, DG backup bays, and civic plaza",
    ],
    specs: [
      { label: "Built-Up Area", value: "350,000 Sq.Ft." },
      { label: "Building Class", value: "Grade-A Corporate Commercial Tower" },
      { label: "Completion", value: "Delivered 2025" },
      { label: "Client", value: "Nexus Corporate Developers Ltd." },
    ],
    coverImage: "/images/gallery-commercial.jpg",
    galleryImages: ["/images/gallery-commercial.jpg"],
    progressPercent: 100,
    featured: true,
    displayOrder: 6,
    milestones: [
      {
        orderIndex: 1,
        stageKey: "FOUNDATION",
        title: "Deep Raft Foundation & Basement Retaining Walls",
        status: "COMPLETED",
        progressPercent: 100,
        targetDate: "2024-03-01",
        completedAt: "2024-02-26",
        notes: "Poured 3,200 cubic meters of M35 concrete with zero cold joints.",
        photos: [],
      },
      {
        orderIndex: 2,
        stageKey: "STRUCTURE",
        title: "Multi-Storey Shear Core & PT Slabs",
        status: "COMPLETED",
        progressPercent: 100,
        targetDate: "2024-11-15",
        completedAt: "2024-11-10",
        notes: "Post-tensioned slabs tensioned and grouted under structural supervision.",
        photos: [],
      },
      {
        orderIndex: 3,
        stageKey: "MEP",
        title: "HVAC Chillers, Fire Sprinklers & High-Tension Busbars",
        status: "COMPLETED",
        progressPercent: 100,
        targetDate: "2025-03-20",
        completedAt: "2025-03-15",
        notes: "Completed fire NOC hydrostatic & smoke extraction trials.",
        photos: [],
      },
      {
        orderIndex: 4,
        stageKey: "FINISHING",
        title: "Unitized Curtain Wall Glazing & Granite Lobbies",
        status: "COMPLETED",
        progressPercent: 100,
        targetDate: "2025-07-30",
        completedAt: "2025-07-24",
        notes: "Double-glazed facade water-penetration hose tested cleanly.",
        photos: ["/images/gallery-commercial.jpg"],
      },
      {
        orderIndex: 5,
        stageKey: "HANDOVER",
        title: "Commissioning & Occupancy Handover",
        status: "COMPLETED",
        progressPercent: 100,
        targetDate: "2025-09-01",
        completedAt: "2025-08-29",
        notes: "Handed over ahead of corporate fit-out deadline.",
        photos: ["/images/gallery-commercial.jpg"],
      },
    ],
    siteUpdates: [],
  },
  {
    slug: "grand-double-height-villa-living-hall",
    projectCode: "SC-2024-022",
    isPublicPortfolio: true,
    title: "Grand Double-Height Villa Living Hall",
    category: "INTERIOR",
    subcategory: "Turnkey Interior Finishing",
    status: "COMPLETED",
    location: "Lakefront Luxury Enclave, Maharashtra",
    areaSqFt: 1850,
    duration: "5 Months",
    deliveryLabel: "Delivered 2024",
    clientName: "Private Residential Estate",
    consultants: "Surbhi Turnkey Interior Division",
    engineerIds: ["eng-jafar-badeghar"],
    summary:
      "Master turnkey interior execution showcasing bookmatched Statuario Italian marble, fluted solid oak acoustic cladding, floating glass stair treads, and architectural cove illumination.",
    description:
      "An architectural interior fit-out transforming a double-height villa volume into a warm luxury sanctuary. Scope covered epoxy-grouted bookmatched marble flooring, precision carpentry, concealed HVAC linear slot diffusers, and smart scene lighting.",
    highlights: [
      "Bookmatched Italian Statuario marble flooring with diamond mirror polish",
      "Fluted solid oak paneling and acoustic timber ceiling baffles",
      "Cantilevered steel-core staircase with laminated glass balustrades",
    ],
    specs: [
      { label: "Interior Area", value: "1,850 Sq.Ft." },
      { label: "Scope", value: "Turnkey Luxury Interior & MEP" },
      { label: "Completion", value: "Delivered 2024" },
    ],
    coverImage: "/images/gallery-interior.jpg",
    galleryImages: ["/images/gallery-interior.jpg"],
    progressPercent: 100,
    featured: false,
    displayOrder: 7,
    milestones: [],
    siteUpdates: [],
  },
  {
    slug: "vanguard-heavy-engineering-logistics-hub",
    projectCode: "SC-2026-031",
    isPublicPortfolio: true,
    title: "Vanguard Heavy Engineering & Logistics Hub",
    category: "INDUSTRIAL",
    subcategory: "Industrial PEB & Warehouse",
    status: "ONGOING",
    location: "National Highway Logistics Belt, Maharashtra",
    areaSqFt: 520000,
    duration: "10 Months",
    deliveryLabel: "Target: Q4 2026",
    expectedHandoverDate: "2027-02-28",
    clientName: "Vanguard Precision Logistics",
    consultants: "Er. Shaiban Patel & Surbhi Industrial PEB Engineering",
    engineerIds: ["eng-shaiban-patel"],
    summary:
      "Heavy manufacturing facility and warehouse built with high-tensile pre-engineered structural steel trusses, FM2 tolerance laser-screeded floors, and automated overhead cranes.",
    description:
      "Engineered for high-throughput industrial operations along the highway corridor, this 520,000 sq.ft. PEB facility integrates wide-span structural steel trusses, EOT crane gantry girders, dock levelers, and vacuum-dewatered FM2 laser-screeded industrial concrete slabs.",
    highlights: [
      "High-tensile PEB steel portal frames spanning 42m clear bay widths",
      "FM2 flatness laser-screeded industrial flooring for VNA reach trucks",
      "18-bay loading dock apron and stormwater harvesting retention pond",
    ],
    specs: [
      { label: "Facility Area", value: "520,000 Sq.Ft." },
      { label: "Structure", value: "Pre-Engineered Steel + FM2 Slab" },
      { label: "Target Handover", value: "Q4 2026" },
      { label: "Client", value: "Vanguard Precision Logistics" },
    ],
    coverImage: "/images/gallery-industrial.jpg",
    galleryImages: ["/images/gallery-industrial.jpg"],
    progressPercent: 64,
    featured: true,
    displayOrder: 8,
    milestones: [
      {
        orderIndex: 1,
        stageKey: "FOUNDATION",
        title: "Subgrade Compaction & Pedestal Footings",
        status: "COMPLETED",
        progressPercent: 100,
        targetDate: "2026-04-30",
        completedAt: "2026-04-28",
        notes: "Plate load tests confirmed 98% MDD compaction across warehouse bays.",
        photos: [],
      },
      {
        orderIndex: 2,
        stageKey: "STRUCTURE",
        title: "PEB Portal Steel Erection & Roof Sheeting",
        status: "COMPLETED",
        progressPercent: 100,
        targetDate: "2026-08-15",
        completedAt: "2026-08-12",
        notes: "Primary rafters, crane gantry girders, and standing-seam roofing locked.",
        photos: ["/images/gallery-industrial.jpg"],
      },
      {
        orderIndex: 3,
        stageKey: "MEP",
        title: "Fire Hydrant Ring, High-Bay LEDs & Sub-Station",
        status: "IN_PROGRESS",
        progressPercent: 75,
        targetDate: "2026-12-20",
        completedAt: null,
        notes: "Main LT/HT panels installed; external hydrant ring hydro-testing in progress.",
        photos: ["/images/gallery-industrial.jpg"],
      },
      {
        orderIndex: 4,
        stageKey: "FINISHING",
        title: "FM2 Laser-Screed Slab & Epoxy Dock Aprons",
        status: "IN_PROGRESS",
        progressPercent: 45,
        targetDate: "2027-01-25",
        completedAt: null,
        notes: "Bays 1–6 laser-screeded and saw-cut; Bays 7–12 rebar mesh placement active.",
        photos: [],
      },
      {
        orderIndex: 5,
        stageKey: "HANDOVER",
        title: "Load Audit & Industrial Commissioning",
        status: "PENDING",
        progressPercent: 0,
        targetDate: "2027-02-28",
        completedAt: null,
        notes: "Final EOT crane load test and dock leveler certification pending.",
        photos: [],
      },
    ],
    siteUpdates: [
      {
        title: "Warehouse Bays 1–6 Laser-Screed Slab Curing Passed",
        summary:
          "F-min / FM2 flatness audit passed across initial 260,000 sq.ft. warehouse floor zone.",
        engineerName: "Er. Shaiban Patel",
        photoUrls: ["/images/gallery-industrial.jpg"],
        loggedAt: "2026-12-05T10:00:00.000Z",
      },
    ],
  },
  // Private Client-Tracked Build (NOT shown in public /projects portfolio)
  {
    slug: "private-deshmukh-commercial-annex-solapur",
    projectCode: "SC-2026-105",
    isPublicPortfolio: false,
    title: "Deshmukh Healthcare & Diagnostics Annex",
    category: "INFRASTRUCTURE",
    subcategory: "Private Institutional Build",
    status: "ONGOING",
    location: "Hotgi Road, Solapur",
    areaSqFt: 14500,
    duration: "15 Months",
    deliveryLabel: "Ongoing Private Contract",
    expectedHandoverDate: "2027-04-30",
    clientName: "Dr. Pradeep Deshmukh",
    consultants: "Er. Shaiban Patel & Er. Jafar Badeghar",
    engineerIds: ["eng-jafar-badeghar", "eng-shaiban-patel"],
    summary:
      "Private client-tracked G+3 healthcare clinic and diagnostics annex with medical gas piping provisions and stretcher elevator shaft.",
    description:
      "Private turnkey contract monitored exclusively through the Surbhi Client Project Progress Tracker.",
    highlights: [
      "Stretcher-sized RCC elevator core & barrier-free ramp geometry",
      "Dedicated isolation earthing and medical-grade MEP conduits",
    ],
    specs: [
      { label: "Built-Up Area", value: "14,500 Sq.Ft." },
      { label: "Location", value: "Hotgi Road, Solapur" },
    ],
    coverImage: "/images/before.jpg",
    galleryImages: ["/images/before.jpg"],
    progressPercent: 54,
    featured: false,
    displayOrder: 9,
    milestones: [
      {
        orderIndex: 1,
        stageKey: "FOUNDATION",
        title: "Deep Footings & Lift Pit Waterproofing",
        status: "COMPLETED",
        progressPercent: 100,
        targetDate: "2026-06-15",
        completedAt: "2026-06-12",
        notes: "Completed crystalline waterproofing of lift pit and tie-beams.",
        photos: [],
      },
      {
        orderIndex: 2,
        stageKey: "STRUCTURE",
        title: "G+3 RCC Frame & Masonry Partitions",
        status: "COMPLETED",
        progressPercent: 100,
        targetDate: "2026-10-30",
        completedAt: "2026-10-28",
        notes: "Third-floor slab de-shuttered; AAC block internal partitions 100% done.",
        photos: ["/images/before.jpg"],
      },
      {
        orderIndex: 3,
        stageKey: "MEP",
        title: "Medical MEP, Conduit Chasing & Fire Risers",
        status: "IN_PROGRESS",
        progressPercent: 70,
        targetDate: "2027-01-10",
        completedAt: null,
        notes: "Copper medical gas conduits and copper earthing pits installed.",
        photos: [],
      },
      {
        orderIndex: 4,
        stageKey: "FINISHING",
        title: "Anti-Skid Hospital Flooring & ACP Facade",
        status: "PENDING",
        progressPercent: 0,
        targetDate: "2027-03-20",
        completedAt: null,
        notes: "Tile and cladding material samples approved by client.",
        photos: [],
      },
      {
        orderIndex: 5,
        stageKey: "HANDOVER",
        title: "Final Commissioning & Handover",
        status: "PENDING",
        progressPercent: 0,
        targetDate: "2027-04-30",
        completedAt: null,
        notes: "Awaiting finishing completion.",
        photos: [],
      },
    ],
    siteUpdates: [
      {
        title: "Third-Floor Slab Cube Test & AAC Partition Completion",
        summary:
          "28-day concrete cube compressive strength achieved 31.4 MPa (exceeding M25 specification).",
        engineerName: "Er. Jafar Badeghar",
        photoUrls: ["/images/before.jpg"],
        loggedAt: "2026-11-28T13:00:00.000Z",
      },
    ],
  },
];

export const SEED_TESTIMONIALS: SeedTestimonial[] = [
  {
    id: "test-1",
    clientName: "Rajeshwar Singhania",
    designation: "Managing Director",
    company: "Apex Realty & Infrastructure",
    projectRef: "Nexus Tower Commercial Headquarters",
    rating: 5,
    quote:
      "Surbhi Constructions executed our commercial tower with remarkable engineering precision. Their milestone tracking and strict adherence to structural safety standards ensured handover ahead of our corporate deadline.",
    featured: true,
    orderIndex: 1,
  },
  {
    id: "test-2",
    clientName: "Dr. Sunita Mehta",
    designation: "Senior Consultant",
    company: "Healthcare & Diagnostics",
    projectRef: "Royal Meadow Luxury Villa",
    rating: 5,
    quote:
      "Building our family villa was a deeply personal milestone. The team at Surbhi Constructions was transparent with itemized billing and uncompromising on structural reinforcement. Zero seepage or hairline cracks years later.",
    featured: true,
    orderIndex: 2,
  },
  {
    id: "test-3",
    clientName: "Vikramaditya Rao",
    designation: "Head of Supply Chain & Logistics",
    company: "IndoLogix Hubs",
    projectRef: "Vanguard Heavy Engineering & Logistics Hub",
    rating: 5,
    quote:
      "For our logistics facility, heavy floor flatness tolerance was non-negotiable for automated reach trucks. Surbhi Constructions delivered FM2 laser screed flooring and pre-engineered trusses that surpassed testing benchmarks.",
    featured: true,
    orderIndex: 3,
  },
  {
    id: "test-4",
    clientName: "Anil Kumar Chawla",
    designation: "Chief Administrative Officer",
    company: "LifeCare Hospitals",
    projectRef: "Hospital Structural Retrofit",
    rating: 5,
    quote:
      "We engaged Surbhi Constructions for structural jacketing and retrofitting of an operational wing. They managed complex civil engineering with exemplary dust control and zero vibration hazards.",
    featured: true,
    orderIndex: 4,
  },
];
