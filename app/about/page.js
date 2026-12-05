import { SCHOOL, CLASSES } from "../../lib/data";

export const metadata = { title: "About - " + SCHOOL.name };

export default function AboutPage() {
  return (
    <div className="card">
      <h1 className="text-2xl font-extrabold text-emerald-900">About {SCHOOL.name}</h1>
      <p className="mt-3 text-slate-600">
        {SCHOOL.name} is located at {SCHOOL.address}, {SCHOOL.state}. We run classes from Nursery to Class 5
        with a focus on strong basics, good values and personal attention for every child.
      </p>
      <h2 className="mt-6 text-lg font-bold">Our Classes</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        {CLASSES.map((c) => (
          <span key={c} className="rounded-full bg-emerald-50 px-4 py-2 font-semibold text-emerald-800">{c}</span>
        ))}
      </div>
      <h2 className="mt-6 text-lg font-bold">Why Parents Choose Us</h2>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-slate-600">
        <li>Online admission, fees, attendance and results - no repeated visits to the school office.</li>
        <li>Every notice reaches parents on the website notice board and the school message system.</li>
        <li>Safe school transport on fixed routes with known drivers.</li>
        <li>Library, computer and activity based learning from an early age.</li>
      </ul>
      <h2 className="mt-6 text-lg font-bold">Principal</h2>
      <p className="mt-2 text-slate-600">{SCHOOL.principalName} - {SCHOOL.principalMessage}</p>
    </div>
  );
}
