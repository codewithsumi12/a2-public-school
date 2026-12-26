import Image from "next/image";
import { SCHOOL } from "../../lib/data";

export const metadata = { title: "Gallery - " + SCHOOL.name };

const ITEMS = [
  { t: "Happy Students", d: "Smiling students with school bags and books", src: "/images/happy-students.webp", pos: "object-top", alt: "Happy students of A 2 PUBLIC SCHOOL with school bags, books and pencils" },
  { t: "Classroom Learning", d: "Caring teachers guide every child", src: "/images/classroom-teacher.webp", pos: "object-[20%_15%]", alt: "Teacher teaching young students in a bright classroom" },
  { t: "Library Reading", d: "Story books and good reading habits", src: "/images/library-reading.webp", pos: "object-top", alt: "Children reading story books in the school library" },
  { t: "Art and Craft", d: "Drawing, colouring and craft activities", src: "/images/art-craft.webp", pos: "object-top", alt: "Children enjoying art and craft activity with colours" },
  { t: "Sports and Play", d: "Games and physical activities for healthy growth", src: "/images/playground-sports.webp", pos: "object-top", alt: "Children playing sports in the school playground" },
  { t: "Books and Pencils", d: "Colourful books, pencils and learning tools", src: "/images/learning-items.webp", pos: "object-top", alt: "School books, pencils, crayons, school bag and alphabet blocks" },
];

export default function GalleryPage() {
  return (
    <div>
      <h1 className="text-2xl font-extrabold text-emerald-900">Gallery &amp; Events</h1>
      <p className="mt-1 text-slate-500">Glimpses of school life at {SCHOOL.name}.</p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 md:grid-cols-3">
        {ITEMS.map((g) => (
          <div key={g.t} className="card overflow-hidden !p-0">
            <div className="relative h-48">
              <Image src={g.src} alt={g.alt} fill loading="lazy" sizes="(max-width: 640px) 100vw, 400px" className={"object-cover " + g.pos} />
              <span className="pointer-events-none absolute bottom-2 right-2 rounded bg-black/35 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-white/85">Suman Kumar Paswan</span>
            </div>
            <div className="p-4">
              <p className="font-bold text-emerald-900">{g.t}</p>
              <p className="text-sm text-slate-500">{g.d}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
