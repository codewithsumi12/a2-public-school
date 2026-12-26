import Image from "next/image";
import { SCHOOL, CLASSES } from "../../lib/data";

export const metadata = { title: "About - " + SCHOOL.name };

export default function AboutPage() {
  return (
    <div className="card reveal sm:!p-8">
      <span className="eyebrow">About Us</span>
      <h1 className="section-title">About {SCHOOL.name}</h1>
      <p className="mt-3 text-slate-600">
        {SCHOOL.name} is located at {SCHOOL.address}, {SCHOOL.state}. We run classes from Nursery to Class 5
        with a focus on strong basics, good values and personal attention for every child.
      </p>
      <div className="relative mt-6 aspect-[4/3] overflow-hidden rounded-3xl shadow-lg shadow-emerald-950/10 ring-1 ring-black/5 sm:aspect-[16/10]">
        <Image src="/images/classroom-teacher.webp" alt="Teacher teaching young students in a classroom at A 2 PUBLIC SCHOOL" fill loading="lazy" sizes="(max-width: 768px) 100vw, 1000px" className="object-cover object-[20%_25%]" />
      </div>
      <h2 className="mt-8 text-xl font-extrabold">Learning at Our School</h2>
      <div className="mt-3 grid items-center gap-5 md:grid-cols-2">
        <p className="text-slate-600">Children learn with books, pencils, colours and fun classroom activities. We build strong reading, writing and Mathematics basics from Nursery to Class 5, with personal attention for every child. Our library time helps children develop a love for story books and good reading habits.</p>
        <div className="relative aspect-[4/3] overflow-hidden rounded-3xl shadow-lg shadow-emerald-950/10 ring-1 ring-black/5">
          <Image src="/images/library-reading.webp" alt="Children reading story books in the school library" fill loading="lazy" sizes="(max-width: 768px) 100vw, 500px" className="object-cover object-[center_65%]" />
        </div>
      </div>
      <h2 className="mt-8 text-xl font-extrabold">Our Classes</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        {CLASSES.map((c) => (
          <span key={c} className="chip !px-4 !py-2 !text-sm">{c}</span>
        ))}
      </div>
      <h2 className="mt-8 text-xl font-extrabold">Why Parents Choose Us</h2>
      <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-slate-600 marker:text-emerald-600">
        <li>Online admission, fees, attendance and results - no repeated visits to the school office.</li>
        <li>Every notice reaches parents on the website notice board and the school message system.</li>
        <li>Safe school transport on fixed routes with known drivers.</li>
        <li>Library, computer and activity based learning from an early age.</li>
      </ul>
      <h2 className="mt-8 text-xl font-extrabold">Principal</h2>
      <p className="mt-2 text-slate-600">{SCHOOL.principalName} - {SCHOOL.principalMessage}</p>
    </div>
  );
}
