import Link from "next/link";
import { WinnerPhoto } from "@/components/projects/WinnerPhoto";
import { TriageDemo } from "@/components/projects/TriageDemo";
import { PROJECTS, AIDFLOW_TEAM } from "@/content/projects";

export const metadata = {
  title: "AidFlow, Congressional App Challenge winner",
  description: "AidFlow helps disaster relief coordinators decide who needs help first. Built by NHSQA students and winner of Congressman Jefferson Shreve's Congressional App Challenge.",
};

const project = PROJECTS.find((p) => p.slug === "aidflow")!;

const STEPS = [
  { title: "A coordinator logs the request", text: "Water rescue, medical help, shelter, food or debris cleanup. The request goes in with the message and, when there is one, a photo of the damage." },
  { title: "AidFlow suggests how urgent it is", text: "It looks for serious words like \u201ctrapped\u201d or \u201cinsulin\u201d and checks the photo with a machine learning model, then suggests a severity from S1 to S4." },
  { title: "The most urgent rise to the top", text: "Every open request sits in one queue, sorted so the people who could die are seen first." },
  { title: "A person makes the call", text: "The coordinator picks the final severity and sends a volunteer team. AidFlow only suggests." },
  { title: "Every decision is saved", text: "Who changed what, when and why is kept, so the team can always look back and check." },
];

export default function Page() {
  return (
    <>
      <section className="page-head bare">
        <div className="wrap proj-hero">
          <div className="stack">
            <p className="proj-kicker"><Link href="/projects">Projects</Link></p>
            <h1>AidFlow</h1>
            <p className="proj-award">Winner of Congressman Jefferson Shreve&apos;s Congressional App Challenge</p>
            <p className="lede">After a flood or storm, help requests pour in faster than anyone can read them. AidFlow helps relief coordinators figure out who needs help first and get the right team to them faster.</p>
          </div>
          {project.photo && (
            <WinnerPhoto {...project.photo} caption="Sathvik Jakkula and Manvith Bolisetty, Hamilton Southeastern High School" priority />
          )}
        </div>
      </section>

      <section className="sev-ladder" aria-label="AidFlow severity levels">
        <div className="wrap">
          <ol>
            <li className="s1"><b>S1</b><span>Someone could die</span></li>
            <li className="s2"><b>S2</b></li>
            <li className="s3"><b>S3</b></li>
            <li className="s4"><b>S4</b><span>It can wait</span></li>
          </ol>
        </div>
      </section>

      <section className="section">
        <div className="wrap stack-lg">
          <div className="stack-sm">
            <h2>Try the first step yourself.</h2>
            <p className="lede">Type a help request or pick one. Watch where it lands in the queue.</p>
          </div>
          <TriageDemo />
        </div>
      </section>

      <section className="section sheet">
        <div className="wrap stack-lg">
          <h2>How AidFlow works</h2>
          <ol className="stages proj-steps">
            {STEPS.map((s) => <li key={s.title}><h3>{s.title}</h3><p>{s.text}</p></li>)}
          </ol>
        </div>
      </section>

      <section className="section night">
        <div className="wrap cols-2">
          <div className="stack">
            <h2>The team</h2>
            <p className="lede">Two students from Hamilton Southeastern High School teamed up with two from Franklin Central High School.</p>
          </div>
          <ul className="team-list">
            {AIDFLOW_TEAM.map((m) => <li key={m.name}><b>{m.name}</b><span>{m.school}</span></li>)}
            <li><b>Two teammates</b><span>Franklin Central High School</span></li>
          </ul>
        </div>
      </section>

      <section className="section">
        <div className="wrap stack">
          <h2>They joined NHSQA. Then they built this. Your turn.</h2>
          <p className="lede">Sathvik and Manvith are NHSQA members. AidFlow is probability and code used on a real problem: what matters most, and how sure are we? Join free, learn the same skills in our lessons, get a mentor, and build the next one.</p>
          <div className="btns">
            <Link href="/join" className="btn">Join NHSQA free</Link>
            <Link href="/learn" className="btn alt">Start the lessons</Link>
            <Link href="/projects" className="btn alt">See all projects</Link>
          </div>
        </div>
      </section>
    </>
  );
}
