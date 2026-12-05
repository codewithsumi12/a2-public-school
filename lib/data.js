// School profile and demo seed data for A 2 PUBLIC SCHOOL.
// Classes run from Nursery to Class 5 only.

export const SCHOOL = {
  name: "A 2 PUBLIC SCHOOL",
  address: "Raja Bazzar, Bailey Road, Patna-800014",
  city: "Patna",
  state: "Bihar",
  phone: "7782863148",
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

const FIRST_NAMES = ["Aarav", "Anvi", "Kunal", "Kiara", "Nikhil", "Sara", "Rohan", "Diya", "Kabir", "Myra", "Ayush", "Avni", "Pranav", "Riya", "Shivam", "Anaya", "Arjun", "Ira", "Dev", "Tara", "Vihaan", "Aisha", "Harsh", "Vanya", "Krishna", "Pari", "Aditya", "Shanaya", "Rudra", "Navya"];
const LAST_NAMES = ["Prasad", "Kumar", "Sinha", "Verma", "Raj", "Singh", "Gupta", "Mahto", "Pandey", "Yadav", "Mishra", "Sharma", "Choudhary", "Srivastava", "Kumari"];
const FATHERS = ["Binod Prasad", "Sunil Kumar", "Suresh Srivastava", "Pramod Prasad", "Arvind Mahto", "Manoj Pandey", "Rajesh Raj", "Ramesh Prasad", "Anil Mishra", "Santosh Yadav", "Deepak Sinha", "Vikash Verma", "Anil Singh", "Rakesh Gupta", "Sanjay Sharma"];
const AREAS = ["Raja Bazzar", "Bailey Road", "Boring Road", "Rajendra Nagar", "Patliputra Colony", "Anisabad", "Phulwari Sharif", "Jagdeo Path", "Khagaul Road", "Ashok Rajpath"];

// Deterministic demo students: 100 students across Nursery to Class 5
export function seedStudents() {
  const perClass = { Nursery: 15, KG: 15, "Class 1": 14, "Class 2": 14, "Class 3": 14, "Class 4": 14, "Class 5": 14 };
  const students = [];
  let id = 1;
  CLASSES.forEach((className, ci) => {
    for (let r = 1; r <= perClass[className]; r++) {
      const n = id - 1;
      students.push({
        id: id,
        name: FIRST_NAMES[n % FIRST_NAMES.length] + " " + LAST_NAMES[(n * 7 + ci) % LAST_NAMES.length],
        className: className,
        rollNo: r,
        section: "A",
        dob: `${2023 - ci}-${String((n % 12) + 1).padStart(2, "0")}-${String((n % 27) + 1).padStart(2, "0")}`,
        gender: n % 3 === 0 ? "Girl" : "Boy",
        fatherName: FATHERS[n % FATHERS.length],
        motherName: "",
        parentPhone: "98620" + String(10000 + n * 137).slice(0, 5),
        address: AREAS[n % AREAS.length] + ", Patna-800014",
        demo: true,
      });
      id++;
    }
  });
  return students;
}

export const TEACHERS = [
  { id: 1, name: "Sunita Devi", subject: "All Subjects", classIncharge: "Nursery", phone: "9812001001", salary: 15000, demo: true },
  { id: 2, name: "Rekha Kumari", subject: "All Subjects", classIncharge: "KG", phone: "9812001002", salary: 15000, demo: true },
  { id: 3, name: "Amit Kumar", subject: "Mathematics", classIncharge: "Class 1", phone: "9812001003", salary: 18000, demo: true },
  { id: 4, name: "Priya Singh", subject: "English", classIncharge: "Class 2", phone: "9812001004", salary: 18000, demo: true },
  { id: 5, name: "Rahul Verma", subject: "Hindi", classIncharge: "Class 3", phone: "9812001005", salary: 17000, demo: true },
  { id: 6, name: "Kavita Kumari", subject: "EVS", classIncharge: "Class 4", phone: "9812001006", salary: 17000, demo: true },
  { id: 7, name: "Sandeep Raj", subject: "Mathematics", classIncharge: "Class 5", phone: "9812001007", salary: 19000, demo: true },
  { id: 8, name: "Anjali Gupta", subject: "English", classIncharge: "", phone: "9812001008", salary: 16000, demo: true },
  { id: 9, name: "Manoj Kumar", subject: "Computer", classIncharge: "", phone: "9812001009", salary: 16000, demo: true },
  { id: 10, name: "Pooja Sharma", subject: "Art & Craft", classIncharge: "", phone: "9812001010", salary: 14000, demo: true },
];

export const SEED_NOTICES = [
  { id: 1, title: "Admissions Open 2026-27", body: "Admissions are open for Nursery to Class 5. Fill the online admission form or visit the school office.", date: "2026-11-20", audience: "All" },
  { id: 2, title: "Winter Timing", body: "School timing from December is 9:00 AM to 2:00 PM. Please send children in full winter uniform.", date: "2026-11-28", audience: "All" },
  { id: 3, title: "Unit Test 2 Date Sheet", body: "Unit Test 2 will start from 15 December. The date sheet is available in the Exam section.", date: "2026-12-01", audience: "All" },
];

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

export const BUS_ROUTES = [
  { id: 1, route: "Route 1 - Bailey Road", driver: "Ramesh Kumar", driverPhone: "9812101001", busNo: "BR01-AB-1234", stops: ["Raja Bazzar", "Bailey Road Chowk", "Jagdeo Path More", "RPS More"] },
  { id: 2, route: "Route 2 - Boring Road", driver: "Suresh Yadav", driverPhone: "9812101002", busNo: "BR01-CD-5678", stops: ["Boring Canal Road", "Sri Krishna Puri", "Patliputra Colony", "Rajendra Nagar"] },
  { id: 3, route: "Route 3 - Danapur Side", driver: "Anil Singh", driverPhone: "9812101003", busNo: "BR01-EF-9012", stops: ["Phulwari Sharif", "Anisabad", "Khagaul", "Danapur Cantt"] },
];

export const EXAMS = [
  { id: 1, name: "Unit Test 1", start: "2026-07-14", end: "2026-07-19" },
  { id: 2, name: "Half Yearly Exam", start: "2026-09-15", end: "2026-09-24" },
  { id: 3, name: "Unit Test 2", start: "2026-12-15", end: "2026-12-20" },
  { id: 4, name: "Annual Exam", start: "2027-03-08", end: "2027-03-18" },
];

export const LIBRARY_BOOKS = [
  { id: 1, title: "Panchatantra Stories", author: "Vishnu Sharma", copies: 5 },
  { id: 2, title: "English Grammar for Kids", author: "R. Gupta", copies: 4 },
  { id: 3, title: "Maths Magic Class 3", author: "NCERT", copies: 6 },
  { id: 4, title: "Akbar Birbal Tales", author: "Classic Tales", copies: 3 },
  { id: 5, title: "My First Atlas", author: "Maple Press", copies: 2 },
];
