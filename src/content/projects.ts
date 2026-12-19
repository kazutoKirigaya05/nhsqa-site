// Projects built by NHSQA students. The first one with an award is featured on /projects.

export type Project = {
  slug: string;
  name: string;
  award?: string;
  summary: string;
  team: string;
  href: string;
  external?: boolean;
  photo?: { src: string; width: number; height: number; alt: string };
};

export const AIDFLOW_TEAM = [
  { name: "Sathvik Jakkula", school: "Hamilton Southeastern High School" },
  { name: "Manvith Bolisetty", school: "Hamilton Southeastern High School" },
] as const;

export const PROJECTS: Project[] = [
  {
    slug: "aidflow",
    name: "AidFlow",
    award: "Winner, Congressman Jefferson Shreve's Congressional App Challenge",
    summary:
      "A website that helps disaster relief coordinators decide who needs help first after a flood or storm. It suggests how urgent each request is, puts the most urgent at the top, and records every decision.",
    team: "Sathvik Jakkula and Manvith Bolisetty (HSE High School) with two teammates from Franklin Central High School",
    href: "/projects/aidflow",
    photo: {
      src: "/projects/aidflow-team.jpg",
      width: 650,
      height: 462,
      alt: "Sathvik Jakkula and Manvith Bolisetty standing in a school hallway",
    },
  },
  {
    slug: "make-bank",
    name: "Make Bank",
    summary:
      "A financial literacy game in two versions: a 37-card tabletop game and an online game. 348 HSE freshmen played it in their seminar classes and told us what they learned.",
    team: "Sathvik Jakkula and Manvith Bolisetty, HSE DECA",
    href: "https://play.nhsqa.org",
    external: true,
  },
];
