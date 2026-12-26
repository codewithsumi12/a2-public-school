import { redirect } from "next/navigation";

// Results and report cards are available only after parent login.
export default function ResultsPage() {
  redirect("/login");
}
