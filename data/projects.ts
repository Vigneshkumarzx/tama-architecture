export type Typology = "Residential" | "Industrial / Commercial" | "Hospitality";

export type ProjectId = "01" | "02" | "03" | "04" | "05" | "06";

/** Portfolio filter buckets (Selected Works tabs). */
export type Category = "Residential" | "Commercial" | "Industrial";
export const CATEGORIES: readonly Category[] = ["Residential", "Commercial", "Industrial"];

export interface Project {
  readonly id: ProjectId;
  readonly slug: string;
  readonly title: string;
  readonly typology: Typology;
  readonly category: Category;
  readonly location: string;
  readonly area: string;
  readonly year: number;
  readonly structuralSystem: string;
  /** Two-sentence case-study abstract for the monograph page. */
  readonly summary: string;
  readonly image: {
    readonly src: string;
    readonly alt: string;
  };
}

/** Unsplash URL at a width the optimizer can downscale from; host allowed in next.config.ts. */
const unsplash = (photoId: string) =>
  `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=2400&q=85`;

export const projects: readonly Project[] = [
  {
    id: "01",
    slug: "laterite-courtyard-house",
    title: "The Laterite Courtyard House",
    typology: "Residential",
    category: "Residential",
    location: "Saravanampatti, Coimbatore",
    area: "4,850 SQ.FT",
    year: 2018,
    structuralSystem: "Exposed RCC + Laterite Masonry",
    summary:
      "A single-storey house wrapped around a shaded courtyard, with 230 mm laterite walls carrying the roof slab on three sides. The courtyard works as the house's lung: warm air leaves through a raised clerestory while north-facing openings pull in cooler air from the garden.",
    image: {
      src: unsplash("photo-1524230572899-a752b3835840"),
      alt: "Lime-washed arcade of repeating arches framing the inner courtyard.",
    },
  },
  {
    id: "02",
    slug: "avinashi-textile-pavilion",
    title: "Avinashi Textile Pavilion",
    typology: "Industrial / Commercial",
    category: "Industrial",
    location: "Avinashi Road, Tiruppur",
    area: "38,200 SQ.FT",
    year: 2020,
    structuralSystem: "Steel Portal Frame + Terracotta Baffle Screen",
    summary:
      "A display and sampling pavilion for a knit-fabric exporter, spanning 24 M clear on steel portal frames. A terracotta baffle screen on the west face cuts afternoon glare on fabric samples and drops façade temperature without mechanical shading.",
    image: {
      src: unsplash("photo-1486718448742-163732cd1544"),
      alt: "Curving terracotta-ribbed facade rising against a clear sky.",
    },
  },
  {
    id: "03",
    slug: "nilgiri-cantilever-villa",
    title: "Nilgiri Cantilever Villa",
    typology: "Hospitality",
    category: "Commercial",
    location: "Kotagiri, The Nilgiris",
    area: "6,400 SQ.FT",
    year: 2022,
    structuralSystem: "Post-Tensioned RCC Cantilever, 6.2M Span",
    summary:
      "A six-key retreat on a 32° slope above Kotagiri, where the upper floor cantilevers 6.2 M past its last column to keep the tea-garden contour untouched. Post-tensioning keeps the slab to 250 mm so the overhang reads as a single plane from the valley.",
    image: {
      src: unsplash("photo-1613977257363-707ba9348227"),
      alt: "White cantilevered upper floor projecting over a glazed living level and pool.",
    },
  },
  {
    id: "04",
    slug: "kovai-monolith-studio",
    title: "Kovai Monolith Studio",
    typology: "Industrial / Commercial",
    category: "Commercial",
    location: "Race Course, Coimbatore",
    area: "3,150 SQ.FT",
    year: 2023,
    structuralSystem: "Board-Formed Monolithic RCC",
    summary:
      "A photography and material-sample studio cast as one board-formed RCC volume, with the formwork board joints set out on the drawings before the first pour. Openings are cut deep into the 300 mm walls so the interior holds steady daylight through the working day.",
    image: {
      src: unsplash("photo-1448630360428-65456885c650"),
      alt: "Dark masonry block with a cantilevered upper storey against a deep blue sky.",
    },
  },
  {
    id: "05",
    slug: "sathy-riverfront-residence",
    title: "Sathy Riverfront Residence",
    typology: "Residential",
    category: "Residential",
    location: "Sathyamangalam, Erode",
    area: "5,700 SQ.FT",
    year: 2025,
    structuralSystem: "RCC Frame + Teak Louvers on Raised Plinth",
    summary:
      "A family residence on the Bhavani river floodplain, lifted on a 1.2 M granite-faced plinth above the recorded 2005 flood line. Teak louvers on the RCC frame shade the river-facing rooms while keeping the view and the breeze.",
    image: {
      src: unsplash("photo-1600585154526-990dced4db0d"),
      alt: "Dark-clad residence at dusk with vertical timber screens and warm interior light.",
    },
  },
  {
    id: "06",
    slug: "tiruppur-processing-unit",
    title: "Tiruppur Fabric Processing Unit",
    typology: "Industrial / Commercial",
    category: "Industrial",
    location: "SIDCO Estate, Tiruppur",
    area: "52,000 SQ.FT",
    year: 2024,
    structuralSystem: "Pre-Engineered Steel + RCC Plinth, Insulated Metal Cladding",
    summary:
      "A dyeing and finishing block for a knitwear exporter, laid out so wet processes, drying and dispatch run in one line without backtracking. Insulated metal cladding and continuous ridge vents keep the shop floor workable through Tiruppur's summer without full mechanical cooling.",
    image: {
      src: unsplash("photo-1574958269340-fa927503f3dd"),
      alt: "Metal-clad industrial block with a long glazed band and vertical colour fins.",
    },
  },
];
