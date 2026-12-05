import { SCHOOL } from "../../lib/data";

export const metadata = { title: "Gallery - " + SCHOOL.name };

const ITEMS = [
  { t: "Annual Function", d: "Cultural programme by our students" },
  { t: "Sports Day", d: "Races, drill and prize distribution" },
  { t: "Independence Day", d: "Flag hoisting and patriotic songs" },
  { t: "Science Exhibition", d: "Models made by Class 4 and 5 students" },
  { t: "Art & Craft Day", d: "Drawing and craft competition" },
  { t: "Annual Prize Day", d: "Toppers and best students honoured" },
];

export default function GalleryPage() {
  return (
    <div>
      <h1 className="text-2xl font-extrabold text-emerald-900">Gallery &amp; Events</h1>
      <p className="mt-1 text-slate-500">Glimpses of school life at {SCHOOL.name}. Event photos shared by the school office are shown here.</p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 md:grid-cols-3">
        {ITEMS.map((g) => (
          <div key={g.t} className="card flex h-44 flex-col justify-end" style={{ background: "linear-gradient(160deg,#e7f4ee,#fdf6e0)" }}>
            <p className="font-bold text-emerald-900">{g.t}</p>
            <p className="text-sm text-slate-500">{g.d}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
