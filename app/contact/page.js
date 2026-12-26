import { SCHOOL } from "../../lib/data";

export const metadata = { title: "Contact - " + SCHOOL.name };

export default function ContactPage() {
  return (
    <div className="reveal grid gap-5 sm:gap-6 md:grid-cols-2">
      <div className="card sm:!p-8">
        <span className="eyebrow">Get in Touch</span>
        <h1 className="section-title">Contact Us</h1>
        <div className="mt-4 space-y-3 text-slate-600">
          <p><strong>School:</strong> {SCHOOL.name}</p>
          <p><strong>Address:</strong> {SCHOOL.address}, {SCHOOL.state}</p>
          <p><strong>Phone / WhatsApp:</strong> {SCHOOL.phone}</p>
          <p className="break-all"><strong>Email:</strong> {SCHOOL.email}</p>
          <p><strong>Principal:</strong> {SCHOOL.principalName}</p>
          <p><strong>Office Hours:</strong> Monday to Saturday, 8:00 AM to 3:00 PM</p>
        </div>
        <a className="btn-gold mt-6 w-full sm:w-auto" href={"https://wa.me/91" + SCHOOL.phone} target="_blank" rel="noreferrer">Chat on WhatsApp</a>
      </div>
      <div className="card sm:!p-8">
        <span className="eyebrow">Visit Us</span>
        <h2 className="section-title !text-[22px]">How to Reach</h2>
        <p className="mt-3 text-slate-600">
          The school is on Bailey Road near Raja Bazaar, easy to reach by auto, bus and school transport.
          Bus routes and stops are listed after login under Transport.
        </p>
        <h2 className="mt-7 text-xl font-extrabold">For Admission</h2>
        <p className="mt-2 text-slate-600">Fill the online admission form - you will get an Application Number instantly. For any help, call the office number above.</p>
      </div>
    </div>
  );
}
