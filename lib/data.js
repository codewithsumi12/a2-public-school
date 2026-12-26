// School profile for A 2 PUBLIC SCHOOL.
// Classes run from Nursery to Class 5 only.

export const SCHOOL = {
  name: "A 2 PUBLIC SCHOOL",
  address: "Raja Bazaar, Bailey Road, Patna-800014",
  city: "Patna",
  state: "Bihar",
  phone: "6206919573",
  email: "a2publicschoolpatna@gmail.com",
  principalName: "Mr. Arvind Sir",
  principalMessage:
    "Dear parents, at A 2 Public School we give every child an environment of love, discipline and quality education. Our goal is not only good marks, but also good values and confidence. Let us build a bright future for our children together.",
  tagline: "Quality education for every child",
  session: "2026-27",
};

export const CLASSES = ["Nursery", "KG", "Class 1", "Class 2", "Class 3", "Class 4", "Class 5"];

// Annual fee structure per class (in rupees)
export const FEE_STRUCTURE = [
  { className: "Nursery", admissionFee: 1000, term1: 4000, term2: 4000, term3: 4000, dueTerm1: "2026-04-10", dueTerm2: "2026-08-10", dueTerm3: "2026-12-10" },
  { className: "KG", admissionFee: 1000, term1: 4500, term2: 4500, term3: 4500, dueTerm1: "2026-04-10", dueTerm2: "2026-08-10", dueTerm3: "2026-12-10" },
  { className: "Class 1", admissionFee: 1500, term1: 5000, term2: 5000, term3: 5000, dueTerm1: "2026-04-10", dueTerm2: "2026-08-10", dueTerm3: "2026-12-10" },
  { className: "Class 2", admissionFee: 1500, term1: 5000, term2: 5000, term3: 5000, dueTerm1: "2026-04-10", dueTerm2: "2026-08-10", dueTerm3: "2026-12-10" },
  { className: "Class 3", admissionFee: 1500, term1: 5500, term2: 5500, term3: 5500, dueTerm1: "2026-04-10", dueTerm2: "2026-08-10", dueTerm3: "2026-12-10" },
  { className: "Class 4", admissionFee: 1500, term1: 5500, term2: 5500, term3: 5500, dueTerm1: "2026-04-10", dueTerm2: "2026-08-10", dueTerm3: "2026-12-10" },
  { className: "Class 5", admissionFee: 2000, term1: 6000, term2: 6000, term3: 6000, dueTerm1: "2026-04-10", dueTerm2: "2026-08-10", dueTerm3: "2026-12-10" },
];

export function feeForClass(className) {
  return FEE_STRUCTURE.find((f) => f.className === className) || FEE_STRUCTURE[2];
}

export function annualTotal(className) {
  const f = feeForClass(className);
  return f.admissionFee + f.term1 + f.term2 + f.term3;
}

// Late fee: Rs 50 per week after due date, capped at Rs 1500 per term
export function lateFeeFor(amount, dueDate, paid) {
  if (paid || !amount) return 0;
  const due = new Date(dueDate);
  const now = new Date();
  if (now <= due) return 0;
  const weeks = Math.ceil((now - due) / (7 * 24 * 60 * 60 * 1000));
  return Math.min(weeks * 50, 1500);
}

export const SUBJECTS = ["Hindi", "English", "Maths", "EVS", "Computer"];

export const TIMETABLE = {
  Nursery: ["Rhymes", "English", "Maths", "Play", "Drawing"],
  KG: ["English", "Maths", "Hindi", "Play", "Drawing"],
  "Class 1": ["Hindi", "English", "Maths", "EVS", "Computer"],
  "Class 2": ["English", "Maths", "Hindi", "EVS", "Computer"],
  "Class 3": ["Maths", "Hindi", "English", "EVS", "Computer"],
  "Class 4": ["Maths", "English", "Hindi", "EVS", "Computer"],
  "Class 5": ["Maths", "English", "EVS", "Hindi", "Computer"],
};

export const BUS_ROUTES = [];

export const EXAMS = [
  { id: 1, name: "Unit Test 1", start: "", end: "" },
  { id: 2, name: "Half Yearly Exam", start: "", end: "" },
  { id: 3, name: "Unit Test 2", start: "", end: "" },
  { id: 4, name: "Annual Exam", start: "", end: "" },
];

export const LIBRARY_BOOKS = [];
