import Link from "next/link";
import { WinnerPhoto } from "@/components/projects/WinnerPhoto";
import { PROJECTS } from "@/content/projects";

export const metadata = {
  title: "Projects",
  description: "Things NHSQA students have built, including AidFlow, winner of the Congressional App Challenge.",
};

export default function Page() {
  const [featured, ...rest] = PROJECTS;
  return (
    <>
      <section className="page-head">
        <div className="wrap stack">
          <h1 className="long">Built by NHSQA students.</h1>
          <p className="lede">The point of learning this stuff is to use it. Here is what our members have made. Join free, and your project could be next.</p>
          <div className="btns"><Link href="/join" className="btn">Join NHSQA free</Link></div>
        </div>
      </section>

      <section className="section">
        <div className="wrap stack-lg">
          <article className="feature-proj">
            {featured.photo && <WinnerPhoto {...featured.photo} caption="Sathvik Jakkula and Manvith Bolisetty" />}
            <div className="stack">
              {featured.award && <p className="proj-award">{featured.award}</p>}
              <h2>{featured.name}</h2>
              <p className="lede">{featured.summary}</p>
              <p className="muted">{featured.team}</p>
              <div className="btns"><Link href={featured.href} className="btn">See how AidFlow works</Link></div>
            </div>
          </article>

          <div className="cols-2">
            {rest.map((p) => (
              <a key={p.slug} href={p.href} className="card link" {...(p.external ? { target: "_blank", rel: "noopener" } : {})}>
                <h3>{p.name}</h3>
                <p>{p.summary}</p>
                <p className="muted">{p.team}</p>
              </a>
            ))}
            <Link href="/contact" className="card link proj-yours">
              <h3>Built something?</h3>
              <p>If you are a member and made an app, a model or a game, tell us. We will put it here.</p>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
