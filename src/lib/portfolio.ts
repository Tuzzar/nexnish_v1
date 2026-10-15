// Real client projects — mirrored from https://ibrahimkholilullah.com/projects

export type PortfolioCategory = string;

export interface CaseStudy {
  overview: string;
  challenge: string;
  approach: string[];
  /** What was built — shown as feature cards. */
  features: { title: string; note: string }[];
  role: string;
}

export interface PortfolioItem {
  slug: string;
  title: string;
  client: string;
  category: PortfolioCategory;
  description: string;
  tags: string[];
  year: number;
  liveUrl: string;
  image: string;
  gradient: string;
  caseStudy?: CaseStudy;
  /** Shown in the homepage "Recent work" section. */
  featured?: boolean;
}

export const PORTFOLIO_CATEGORIES: { key: PortfolioCategory | "All"; label: string }[] = [
  { key: "All", label: "All" },
  { key: "E-commerce", label: "E-commerce" },
  { key: "Education", label: "Education" },
  { key: "Art Studio", label: "Art Studio" },
  { key: "Portfolio", label: "Portfolio" },
  { key: "Agency", label: "Agency" },
];

export const PORTFOLIO: PortfolioItem[] = [
  {
    slug: "nuqtah-naturals",
    title: "Nuqtah Naturals",
    client: "Nuqtah Naturals",
    category: "E-commerce",
    description: "A premium online fruit house — from orchard to doorstep.",
    tags: ["UI/UX Design", "E-commerce", "Mobile-first"],
    year: 2026,
    liveUrl: "https://nuqtahnaturals.com/",
    image: "/assets/portfolio/nuqtah-naturals.jpg",
    gradient: "from-emerald-500/30 via-lime-500/20 to-amber-500/30",
    caseStudy: {
      overview:
        "Nuqtah Naturals sells hand-picked, chemical-free fruits, dates, honey and organic goods across Bangladesh. They needed a store that felt as premium as their produce and made ordering seasonal items effortless.",
      challenge:
        "Seasonal products with different units (per kg, per crate, per piece), a catalogue that changes every few weeks, and customers who mostly shop on their phones. The store had to build trust quickly and make it obvious that the fruit is fresh and natural.",
      approach: [
        "Built a warm, editorial design that puts the produce first — large photography, generous spacing and a clear 'Shop the Collection' path.",
        "Designed a product system that handles mixed units and combos, with 'Add' and 'Buy Now' on every card for a faster checkout.",
        "Added trust signals up front: the four-step orchard-to-door promise, delivery information and customer stories.",
        "Organised the catalogue into curated collections — fresh fruits, raw honey, nuts, oils, dates and spices.",
      ],
      features: [
        {
          title: "Seasonal catalogue",
          note: "Featured picks and seasonal favourites that the team can update as the harvest changes.",
        },
        {
          title: "Flexible pricing units",
          note: "Products sold per kg, per crate, per piece or as family combos.",
        },
        {
          title: "Category collections",
          note: "Shop by category for fruits, dates, honey, nuts, oils and spices.",
        },
        {
          title: "Mobile-first checkout",
          note: "Quick add-to-cart and buy-now actions designed for phone shoppers.",
        },
      ],
      role: "UI/UX Design, Web Development, E-commerce Setup, Content Structure",
    },
  },
  {
    slug: "nuqtah-institute",
    title: "Nuqtah Institute",
    client: "Nuqtah Institute",
    category: "Education",
    description: "From a single dot to meaningful masterpieces.",
    tags: ["UI/UX Design", "Bangla-first", "Education"],
    year: 2026,
    liveUrl: "https://nuqtahinstitute.com/",
    image: "/assets/portfolio/nuqtah-institute.jpg",
    gradient: "from-sky-500/30 via-indigo-500/20 to-violet-500/30",
    caseStudy: {
      overview:
        "Nuqtah Institute teaches Arabic calligraphy, general art, kids' creative courses, English and maths. The website needed to present many different courses clearly — in Bangla — and turn interested visitors into enrolled students.",
      challenge:
        "Very different audiences (adult art learners and parents of young children) on one site, a large course catalogue, and a primarily Bangla-speaking audience that needed a simple, guided path to enrol.",
      approach: [
        "Wrote and structured the site in Bangla first, with English labels where they help clarity.",
        "Grouped courses into clear disciplines so each audience finds their path in one click.",
        "Explained the learning journey in four simple steps — discover, apply, learn, showcase — to remove doubt before enrolling.",
        "Highlighted the institute's heritage and student numbers to build trust.",
      ],
      features: [
        {
          title: "Discipline-based navigation",
          note: "General art, Arabic calligraphy, kids' creative hub, kids' English and magic maths.",
        },
        {
          title: "Guided enrolment journey",
          note: "A four-step path from choosing a course to showcasing work.",
        },
        { title: "Bangla-first content", note: "Natural, readable Bangla typography throughout." },
        {
          title: "Art & frame shop",
          note: "A space to present framed pieces alongside the courses.",
        },
      ],
      role: "UI/UX Design, Web Development, Bangla Content Structure",
    },
  },
  {
    slug: "byat-al-qalam",
    title: "Byat Al-Qalam",
    client: "Byat Al-Qalam",
    category: "Art Studio",
    description: "Where every stroke becomes a story.",
    tags: ["Art Direction", "Online Gallery", "Bilingual"],
    year: 2026,
    liveUrl: "https://byatalqalam.com/en",
    image: "/assets/portfolio/byat-al-qalam.jpg",
    gradient: "from-amber-500/30 via-orange-500/20 to-rose-500/30",
    caseStudy: {
      overview:
        "Byat Al-Qalam is the studio of artist Lubna Akter — original calligraphy and abstract paintings, classes and commissions. The site brings the gallery, the classroom and the artist's story under one roof.",
      challenge:
        "One brand doing three things — selling original paintings, running classes and telling the artist's story — without the site feeling cluttered or like a generic online shop.",
      approach: [
        "Organised the whole site around 'three doors, one house': Learn, Collect and Discover.",
        "Designed a gallery-style collection with the artwork as the hero, each piece with its title, artist and price.",
        "Gave the artist her own section so collectors connect with the person behind the work.",
        "Built it bilingual so both local and international visitors feel at home.",
      ],
      features: [
        {
          title: "Online gallery",
          note: "Original, signed paintings presented like an exhibition, with prices.",
        },
        {
          title: "Classes",
          note: "Hands-on calligraphy and painting courses, from first reed pen to finished canvas.",
        },
        {
          title: "Artist story",
          note: "A dedicated section introducing Lubna Akter and her work.",
        },
        { title: "Bilingual", note: "English and Bangla versions of the site." },
      ],
      role: "Art Direction, UI/UX Design, Web Development",
    },
  },
  {
    slug: "osman-al-ahnaf",
    title: "Osman Al Ahnaf",
    client: "Osman Al Ahnaf",
    category: "Portfolio",
    description: "Cinematic stories, frame by frame.",
    tags: ["UI/UX Design", "Video Portfolio", "Dark UI"],
    year: 2026,
    liveUrl: "https://osmanalahnaf.online/",
    image: "/assets/portfolio/osman-al-ahnaf.jpg",
    gradient: "from-neutral-500/30 via-zinc-500/20 to-stone-500/30",
    caseStudy: {
      overview:
        "Osman Al Ahnaf is a video editor, typographer, designer and writer. He needed a portfolio that felt closer to cinema than content — one place for his videos, Bangla typography posters and writing.",
      challenge:
        "Five different crafts — editing, content, typography, design and writing — had to sit together without diluting his point of view, while keeping heavy video and image work fast to browse.",
      approach: [
        "Opened with a showreel and a single clear line about who he is.",
        "Presented the five disciplines as one connected practice instead of separate services.",
        "Built dedicated video and photo sections so each body of work gets room to breathe.",
        "Kept the interface dark and quiet so the work itself carries the mood.",
      ],
      features: [
        {
          title: "Showreel hero",
          note: "A two-minute reel up front to show the range in seconds.",
        },
        {
          title: "Video library",
          note: "Cinematic shorts, vocal pieces and tutorials, organised by type and year.",
        },
        { title: "Typography gallery", note: "Bangla poetry and lyrics set as posters." },
        { title: "Project enquiries", note: "A direct 'start a project' path for new clients." },
      ],
      role: "UI/UX Design, Web Development",
    },
  },
  {
    slug: "ibn-mobarak-art-gallery",
    title: "Ibn Mobarak Art Gallery",
    client: "Ibn Mobarak Art Gallery",
    category: "E-commerce",
    description:
      "An online store for art and calligraphy supplies — paints, stretched canvases, calligraphy pens, easels and art kits, with cash on delivery across Bangladesh.",
    tags: ["E-commerce", "Art Supplies", "Cash on Delivery"],
    year: 2026,
    liveUrl: "https://ibn-mobarak.ibrahimkholilullah.workers.dev/",
    image: "/assets/portfolio/ibn-mobarak.jpg",
    gradient: "from-orange-500/30 via-rose-500/20 to-amber-500/30",
  },
  {
    slug: "withu-bd",
    title: "WithU BD",
    client: "WithU",
    category: "E-commerce",
    description:
      "A gift shop for curated handcrafted gifts — personalised hampers, artisan pieces and beautifully wrapped surprises, delivered across Bangladesh.",
    tags: ["E-commerce", "Gifts", "Handcrafted"],
    year: 2026,
    liveUrl: "https://withubd.com/",
    image: "/assets/portfolio/withu-bd.jpg",
    gradient: "from-pink-500/30 via-rose-500/20 to-fuchsia-500/30",
  },
  {
    slug: "nexnish",
    title: "NexNish",
    client: "NexNish",
    category: "Agency",
    description:
      "Our own platform — digital products, web services and free in-browser tools in one place.",
    tags: ["React", "TanStack Start", "Supabase", "Cloudflare"],
    year: 2026,
    liveUrl: "https://nexnish.com/",
    image: "/assets/portfolio/nexnish.jpg",
    gradient: "from-orange-500/30 via-amber-500/20 to-red-500/30",
  },
];
