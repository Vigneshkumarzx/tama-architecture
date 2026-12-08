import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Footer from "@/components/Footer";
import { projects } from "@/data/projects";

const mono = "font-mono text-[11px] leading-none tracking-[0.08em] uppercase";

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

const findProject = (slug: string) => projects.findIndex((p) => p.slug === slug);

export async function generateMetadata(props: PageProps<"/works/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const project = projects[findProject(slug)];
  if (!project) return {};
  return {
    title: `${project.title} — TAMA ARCHITECTURES`,
    description: project.summary,
  };
}

export default async function ProjectPage(props: PageProps<"/works/[slug]">) {
  const { slug } = await props.params;
  const index = findProject(slug);
  if (index === -1) notFound();

  const project = projects[index];
  const next = projects[(index + 1) % projects.length];
  const total = String(projects.length).padStart(2, "0");

  const specs: [string, string][] = [
    ["Index", `${project.id} / ${total}`],
    ["Typology", project.typology],
    ["Location", project.location],
    ["Built area", project.area],
    ["Completed", String(project.year)],
    ["Structural system", project.structuralSystem],
  ];

  return (
    <>
      <main className="flex-1">
        <article aria-labelledby="project-title">
          {/* Breadcrumb */}
          <div className="container-arch">
            <div className={`flex items-center justify-between border-b border-ink/12 py-4 ${mono}`}>
              <Link
                href="/#works"
                className="group inline-flex items-center gap-2 text-ink transition-transform duration-150 active:scale-[0.98] focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-ink"
              >
                <span
                  aria-hidden="true"
                  className="transition-transform duration-200 ease-arch group-hover:-translate-x-1"
                >
                  ←
                </span>
                Index / Selected Works
              </Link>
              <span className="text-stone">
                Project {project.id} / {total}
              </span>
            </div>

            {/* Title — 3/9 split */}
            <header className="grid grid-cols-4 gap-y-6 py-16 md:grid-cols-12 md:py-24">
              <div className={`col-span-4 flex flex-col gap-3 pt-3 md:col-span-3 ${mono}`}>
                <span className="text-brass">{project.id}</span>
                <span className="text-stone">{project.typology}</span>
              </div>
              <div className="col-span-4 md:col-span-9">
                <h1
                  id="project-title"
                  className="font-serif text-5xl leading-[0.94] tracking-[-0.03em] text-ink sm:text-7xl lg:text-[6.5rem]"
                >
                  {project.title}
                </h1>
                <p className={`mt-6 text-stone ${mono}`}>
                  {project.location} — {project.year}
                </p>
              </div>
            </header>
          </div>

          {/* Full-bleed hero */}
          <figure className="border-y border-ink/12">
            <div className="relative h-[60svh] w-full bg-plaster md:h-[82svh]">
              <Image
                src={project.image.src}
                alt={project.image.alt}
                fill
                sizes="100vw"
                quality={85}
                preload
                loading="eager"
                className="object-cover"
              />
            </div>
            <figcaption className="container-arch">
              <div className={`flex justify-between gap-4 py-3 text-stone ${mono}`}>
                <span>{project.structuralSystem}</span>
                <span className="hidden sm:inline">{project.area}</span>
              </div>
            </figcaption>
          </figure>

          {/* Abstract + specs */}
          <div className="container-arch">
            <div className="grid grid-cols-4 gap-y-10 py-28 md:grid-cols-12 md:py-40">
              <p className={`col-span-4 pt-3 text-stone md:col-span-3 ${mono}`}>Abstract</p>
              <p className="col-span-4 max-w-[30ch] font-serif text-3xl leading-[1.08] tracking-[-0.02em] text-ink md:col-span-9 md:text-5xl">
                {project.summary}
              </p>

              <p className={`col-span-4 pt-3 text-stone md:col-span-3 md:mt-20 ${mono}`}>
                Specification
              </p>
              <dl className="col-span-4 border-t border-ink/12 md:col-span-9 md:mt-20">
                {specs.map(([term, detail]) => (
                  <div
                    key={term}
                    className="grid grid-cols-4 gap-4 border-b border-ink/12 py-4 md:grid-cols-9"
                  >
                    <dt className={`col-span-2 text-stone md:col-span-3 ${mono}`}>{term}</dt>
                    <dd className="col-span-2 text-[15px] text-ink md:col-span-6">{detail}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          {/* Next project */}
          <nav aria-label="Next project" className="border-t border-ink/12">
            <Link
              href={`/works/${next.slug}`}
              className="group block transition-colors duration-200 ease-arch hover:bg-plaster focus-visible:bg-plaster focus-visible:outline-none"
            >
              <div className="container-arch grid grid-cols-4 gap-y-6 py-20 md:grid-cols-12 md:py-28">
                <span
                  className={`col-span-4 pt-3 text-stone transition-colors duration-200 ease-arch group-hover:text-brass group-focus-visible:text-brass md:col-span-3 ${mono}`}
                >
                  Next project — {next.id} / {total}
                </span>
                <span className="col-span-4 flex items-baseline justify-between gap-6 md:col-span-9">
                  <span className="font-serif text-4xl leading-[0.95] tracking-[-0.03em] text-ink transition-transform duration-200 ease-arch group-hover:translate-x-2 group-focus-visible:translate-x-2 md:text-7xl">
                    {next.title}
                  </span>
                  <span
                    aria-hidden="true"
                    className="font-serif text-4xl text-ink transition-transform duration-200 ease-arch group-hover:translate-x-2 md:text-6xl"
                  >
                    →
                  </span>
                </span>
              </div>
            </Link>
          </nav>
        </article>
      </main>
      <Footer />
    </>
  );
}
