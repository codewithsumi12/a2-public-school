import { SCHOOL } from "../../lib/data";

export const metadata = { title: "Contact - " + SCHOOL.name };

export default function ContactPage() {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="card">
        <h1 className="text-2xl font-extrabold text-emerald-900">Contact Us</h1>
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
      <div className="card">
        <h2 className="text-lg font-bold">How to Reach</h2>
        <p className="mt-3 text-slate-600">
          The school is on Bailey Road near Raja Bazaar, easy to reach by auto, bus and school transport.
          Bus routes and stops are listed after login under Transport.
        </p>
        <h2 className="mt-6 text-lg font-bold">For Admission</h2>
        <p className="mt-2 text-slate-600">Fill the online admission form - you will get an Application Number instantly. For any help, call the office number above.</p>
      </div>
    </div>
  );
}
