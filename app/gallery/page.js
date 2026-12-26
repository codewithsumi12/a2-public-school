import Image from "next/image";
import { SCHOOL } from "../../lib/data";

export const metadata = { title: "Gallery - " + SCHOOL.name };

const ITEMS = [
  { t: "Happy Students", d: "Smiling students with school bags and books", src: "/images/happy-students.webp", pos: "object-[85%_center]", alt: "Happy students of A 2 PUBLIC SCHOOL with school bags, books and pencils" },
  { t: "Classroom Learning", d: "Caring teachers guide every child", src: "/images/classroom-teacher.webp", pos: "object-[20%_30%]", alt: "Teacher teaching young students in a bright classroom" },
  { t: "Library Reading", d: "Story books and good reading habits", src: "/images/library-reading.webp", pos: "object-[center_65%]", alt: "Children reading story books in the school library" },
  { t: "Art and Craft", d: "Drawing, colouring and craft activities", src: "/images/art-craft.webp", pos: "object-[center_60%]", alt: "Children enjoying art and craft activity with colours" },
  { t: "Sports and Play", d: "Games and physical activities for healthy growth", src: "/images/playground-sports.webp", pos: "object-[center_60%]", alt: "Children playing sports in the school playground" },
  { t: "Books and Pencils", d: "Colourful books, pencils and learning tools", src: "/images/learning-items.webp", pos: "object-center", alt: "School books, pencils, crayons, school bag and alphabet blocks" },
];

export default function GalleryPage() {
  return (
    <div>
      <span className="eyebrow">Photo Gallery</span>
      <h1 className="section-title">Gallery &amp; Events</h1>
      <p className="section-sub">Glimpses of school life at {SCHOOL.name}.</p>
      <div className="reveal mt-6 grid gap-4 sm:grid-cols-2 sm:gap-5 md:grid-cols-3">
        {ITEMS.map((g) => (
          <div key={g.t} className="card card-hover group overflow-hidden !p-0">
            <div className="relative aspect-[4/3]">
              <Image src={g.src} alt={g.alt} fill loading="lazy" sizes="(max-width: 640px) 100vw, 400px" className={"object-cover transition duration-500 group-hover:scale-105 " + g.pos} />
            </div>
            <div className="p-4 sm:p-5">
              <p className="font-extrabold text-emerald-950">{g.t}</p>
              <p className="text-sm text-slate-500">{g.d}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
