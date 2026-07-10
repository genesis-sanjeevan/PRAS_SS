export interface Category {
  id: number;
  key: string;
  title: string;
  objective: string;
  questions: string[];
  observations: string[];
  guide: Record<number, string>;
  training: string;
}

export const CATEGORIES: Category[] = [
  {
    id: 1,
    key: "motivation",
    title: "Career Motivation",
    objective:
      "Career clarity, intrinsic motivation, long-term commitment, ambition, alignment of personal goals with career aspirations.",
    questions: [
      "What inspired you to pursue this career path?",
      "How does this role align with your personal goals?",
      "What aspects of this industry excite you the most?",
      "Where do you see yourself making an impact in this field?",
      "What motivates you to keep growing in this profession?",
    ],
    observations: [
      "Career clarity",
      "Passion and enthusiasm",
      "Goal orientation",
      "Confidence",
      "Long-term commitment",
    ],
    guide: {
      5: "Clear career vision, highly motivated, well-researched goals, passion with practical reasoning.",
      4: "Good clarity and motivation with realistic goals.",
      3: "Moderate clarity but lacks depth or examples.",
      2: "Limited understanding of career direction.",
      1: "No clear motivation or career direction.",
    },
    training: "Career clarity workshop + industry immersion sessions",
  },
  {
    id: 2,
    key: "strengths",
    title: "Key Strengths & Skills",
    objective:
      "Awareness of strengths, technical competencies, soft skills, confidence, and ability to apply skills in real situations.",
    questions: [
      "What do you consider your top three strengths?",
      "Can you describe a project where you successfully used these strengths?",
      "What technical or soft skills make you stand out from other candidates?",
      "How do you continuously improve your skills?",
      "How do your strengths contribute when working in a team?",
    ],
    observations: [
      "Skill awareness",
      "Confidence",
      "Practical exposure",
      "Communication",
      "Ability to articulate achievements",
    ],
    guide: {
      5: "Clearly identifies strengths with strong practical examples.",
      4: "Good understanding of strengths with relevant examples.",
      3: "Average awareness with limited examples.",
      2: "Unable to clearly explain strengths.",
      1: "No awareness of strengths.",
    },
    training: "Skill-mapping exercise + portfolio / achievement articulation coaching",
  },
  {
    id: 3,
    key: "weaknesses",
    title: "Weaknesses & Improvement Areas",
    objective:
      "Self-awareness, willingness to learn, coachability, resilience, growth mindset.",
    questions: [
      "What is one professional weakness you have identified in yourself?",
      "Tell me about a situation where you made a mistake. What did you learn from it?",
      "How do you respond when someone gives you constructive criticism?",
      "What skill are you currently trying to improve, and what are you doing to improve it?",
      "If your manager points out poor performance, what would be your immediate response?",
    ],
    observations: [
      "Self-awareness",
      "Acceptance of feedback",
      "Growth mindset",
      "Emotional maturity",
      "Willingness to improve",
    ],
    guide: {
      5: "Highly self-aware, accepts feedback positively, has a clear improvement plan.",
      4: "Good awareness with genuine efforts to improve.",
      3: "Average awareness but limited action.",
      2: "Defensive or vague answers.",
      1: "Denies weaknesses or blames others.",
    },
    training: "Coachability & feedback-response coaching + reflective journaling practice",
  },
  {
    id: 4,
    key: "responsibility",
    title: "Responsibility & Ownership",
    objective: "Accountability, reliability, commitment, discipline, ownership of work.",
    questions: [
      "Tell me about a situation where you took complete ownership of a task.",
      "Have you ever failed to meet a deadline? What happened?",
      "When something goes wrong in a project, what is your first reaction?",
      "Describe a time when you went beyond what was expected of you.",
      "How do you prioritize your work when you have multiple responsibilities?",
    ],
    observations: [
      "Accountability",
      "Reliability",
      "Time management",
      "Ownership mindset",
      "Professional commitment",
    ],
    guide: {
      5: "Takes complete ownership and responsibility.",
      4: "Usually responsible with good examples.",
      3: "Accepts responsibility occasionally.",
      2: "Frequently shifts responsibility.",
      1: "Avoids accountability.",
    },
    training: "Accountability & time-management fundamentals",
  },
  {
    id: 5,
    key: "stress",
    title: "Stress & Pressure Management",
    objective:
      "Resilience, emotional control, decision-making, adaptability under pressure, stress tolerance.",
    questions: [
      "Tell me about a stressful situation you successfully handled.",
      "How do you manage multiple deadlines?",
      "What do you do when your workload suddenly increases?",
      "Describe a situation where things did not go according to plan.",
      "How do you stay motivated during difficult periods?",
    ],
    observations: [
      "Emotional stability",
      "Calmness",
      "Problem-solving",
      "Resilience",
      "Positive attitude",
    ],
    guide: {
      5: "Calm, logical, solution-oriented.",
      4: "Handles pressure well.",
      3: "Manages stress reasonably.",
      2: "Easily overwhelmed.",
      1: "Cannot function effectively under pressure.",
    },
    training: "Stress-management & resilience-building sessions",
  },
  {
    id: 6,
    key: "vision",
    title: "Long-term Career Vision",
    objective:
      "Long-term planning, ambition, career commitment, future readiness, professional goal setting.",
    questions: [
      "Where do you see yourself in the next five years?",
      "What steps are you taking today to achieve your long-term career goals?",
      "How does your first job fit into your overall career plan?",
      "What additional skills or certifications do you plan to acquire?",
      "What does career success mean to you?",
    ],
    observations: [
      "Career planning",
      "Ambition",
      "Commitment",
      "Future readiness",
      "Goal orientation",
    ],
    guide: {
      5: "Well-defined career plan with realistic milestones.",
      4: "Good career direction with actionable plans.",
      3: "General goals but limited planning.",
      2: "Unclear career direction.",
      1: "No long-term vision.",
    },
    training: "Goal-setting & career-mapping workshop",
  },
  {
    id: 7,
    key: "communication",
    title: "Communication & Interpersonal Skills",
    objective:
      "Verbal communication, listening ability, clarity of expression, relationship building, emotional intelligence, professionalism.",
    questions: [
      "Describe a situation where your communication helped solve a problem.",
      "How would you explain a difficult concept to someone with no background in it?",
      "Tell me about a misunderstanding you experienced and how you resolved it.",
      "How do you ensure people clearly understand your message?",
      "How do you respond when you receive constructive criticism from your manager?",
    ],
    observations: [
      "Communication clarity",
      "Listening skills",
      "Confidence",
      "Professional language",
      "Eye contact and body language",
    ],
    guide: {
      5: "Excellent communicator with active listening and confidence.",
      4: "Communicates clearly with good interpersonal skills.",
      3: "Average communication with occasional gaps.",
      2: "Difficulty expressing ideas.",
      1: "Poor communication and listening skills.",
    },
    training: "Business communication & active-listening lab",
  },
  {
    id: 8,
    key: "adaptability",
    title: "Adaptability & Learning Agility",
    objective:
      "Learning ability, flexibility, curiosity, innovation, openness to change.",
    questions: [
      "Tell me about a time when you had to learn something completely new.",
      "How do you respond when processes or plans suddenly change?",
      "What is the last new skill you learned outside your academic curriculum?",
      "How do you keep yourself updated with industry trends?",
      "Describe a situation where you had to adapt to a new environment or team.",
    ],
    observations: [
      "Learning attitude",
      "Adaptability",
      "Curiosity",
      "Innovation",
      "Confidence in unfamiliar situations",
    ],
    guide: {
      5: "Learns quickly and adapts confidently.",
      4: "Adapts well with minimal guidance.",
      3: "Accepts change but needs support.",
      2: "Resists change.",
      1: "Unable to adapt effectively.",
    },
    training: "Learning-agility & change-readiness bootcamp",
  },
  {
    id: 9,
    key: "teamwork",
    title: "Teamwork & Collaboration",
    objective:
      "Collaboration, teamwork, leadership potential, conflict management, contribution toward group success.",
    questions: [
      "Tell me about a time you worked successfully in a team.",
      "What role do you usually take when working in a team?",
      "Describe a disagreement you had with a teammate and how you handled it.",
      "How do you support teammates who are struggling?",
      "In your opinion, what makes a team successful?",
    ],
    observations: [
      "Collaboration",
      "Leadership potential",
      "Conflict resolution",
      "Respect for others",
      "Emotional maturity",
    ],
    guide: {
      5: "Excellent team player with leadership qualities.",
      4: "Works well with teams and collaborates effectively.",
      3: "Participates adequately but needs guidance.",
      2: "Limited collaboration skills.",
      1: "Poor team orientation.",
    },
    training: "Team collaboration & conflict-resolution workshop",
  },
  {
    id: 10,
    key: "integrity",
    title: "Professional Integrity & Commitment",
    objective:
      "Ethics, honesty, accountability, trustworthiness, reliability, commitment to professional responsibilities.",
    questions: [
      "Tell me about a mistake you made and how you handled it.",
      "What does professional integrity mean to you?",
      "If you were asked to do something unethical at work, what would you do?",
      "How do you manage multiple responsibilities and deadlines?",
      "Why should an employer trust you with important responsibilities?",
    ],
    observations: [
      "Integrity",
      "Accountability",
      "Professional ethics",
      "Reliability",
      "Trustworthiness",
    ],
    guide: {
      5: "Demonstrates exceptional integrity, accountability, and ethical decision-making.",
      4: "Strong professional values with good examples.",
      3: "Understands ethics but lacks practical examples.",
      2: "Limited understanding of professional responsibility.",
      1: "Displays poor ethical awareness or accountability.",
    },
    training: "Professional ethics & workplace-integrity briefing",
  },
];

export const OVERALL_TRAITS = [
  "Confidence",
  "Grooming",
  "Eye contact",
  "Body language",
  "Listening skills",
  "Positive attitude",
  "Initiative",
  "Emotional maturity",
  "Overall employability impression",
];

export const DEGREE_SPECIALIZATIONS: Record<string, string[]> = {
  MBA: ["Marketing", "Finance", "HR", "Logistics", "Other"],
  MCA: ["Software Systems", "Data Science", "Other"],
  BCom: ["General", "Accounting & Finance", "Other"],
  MCom: ["General", "Accounting & Finance", "Other"],
  BBA: ["Marketing", "Finance", "HR", "General", "Other"],
  BA: ["Economics", "English", "Psychology", "Other"],
  BSc: ["Computer Science", "Mathematics", "Physics", "Chemistry", "Biotechnology", "Other"],
  BE: ["CSE", "IT", "AI & DS", "ECE", "EEE", "Mechanical", "Civil", "Other"],
  BTech: ["CSE", "IT", "AI & DS", "ECE", "EEE", "Mechanical", "Civil", "Other"],
  Other: ["General"],
};

export const DEFAULT_WEIGHTS = Object.fromEntries(CATEGORIES.map((c) => [c.key, 1.0]));

export const WEIGHT_PROFILES: Record<string, Record<string, number>> = {
  Marketing: { ...DEFAULT_WEIGHTS, communication: 1.4, adaptability: 1.3, teamwork: 1.3 },
  Finance: { ...DEFAULT_WEIGHTS, integrity: 1.4, responsibility: 1.3, stress: 1.3 },
  HR: { ...DEFAULT_WEIGHTS, communication: 1.4, teamwork: 1.3, weaknesses: 1.2 },
  Logistics: { ...DEFAULT_WEIGHTS, adaptability: 1.4, vision: 1.2, responsibility: 1.3 },
  General: { ...DEFAULT_WEIGHTS },
  Default: { ...DEFAULT_WEIGHTS },
};

export function getWeightProfile(spec: string) {
  return WEIGHT_PROFILES[spec] || WEIGHT_PROFILES.Default;
}

export interface CareerRole {
  role: string;
  primary: string[];
}

export const CAREER_DB: Record<string, CareerRole[]> = {
  "MBA|Marketing": [
    { role: "Sales Executive", primary: ["motivation", "communication", "teamwork"] },
    { role: "Digital Marketing Executive", primary: ["adaptability", "communication", "strengths"] },
    { role: "Brand Executive", primary: ["communication", "vision", "strengths"] },
    { role: "Business Development Associate", primary: ["motivation", "communication", "responsibility"] },
  ],
  "MBA|Finance": [
    { role: "Financial Analyst", primary: ["integrity", "responsibility", "strengths"] },
    { role: "Credit Analyst", primary: ["integrity", "stress", "responsibility"] },
    { role: "Banking Associate", primary: ["integrity", "communication", "responsibility"] },
    { role: "Investment Operations Executive", primary: ["responsibility", "stress", "integrity"] },
  ],
  "MBA|HR": [
    { role: "HR Executive", primary: ["communication", "teamwork", "weaknesses"] },
    { role: "Recruiter", primary: ["communication", "motivation", "teamwork"] },
    { role: "Talent Acquisition Associate", primary: ["communication", "adaptability", "teamwork"] },
    { role: "Learning & Development Coordinator", primary: ["communication", "vision", "weaknesses"] },
  ],
  "MBA|Logistics": [
    { role: "Supply Chain Analyst", primary: ["adaptability", "responsibility", "vision"] },
    { role: "Operations Executive", primary: ["responsibility", "stress", "adaptability"] },
    { role: "Logistics Planning Associate", primary: ["vision", "adaptability", "responsibility"] },
  ],
  BCom: [
    { role: "Accountant", primary: ["integrity", "responsibility", "strengths"] },
    { role: "Auditor", primary: ["integrity", "responsibility", "weaknesses"] },
    { role: "Tax Associate", primary: ["integrity", "responsibility", "adaptability"] },
    { role: "Finance Executive", primary: ["integrity", "communication", "responsibility"] },
  ],
  MCom: [
    { role: "Accountant", primary: ["integrity", "responsibility", "strengths"] },
    { role: "Auditor", primary: ["integrity", "responsibility", "weaknesses"] },
    { role: "Finance Executive", primary: ["integrity", "communication", "responsibility"] },
  ],
  "BSc|Computer Science": [
    { role: "Software Developer", primary: ["strengths", "adaptability", "responsibility"] },
    { role: "QA Engineer", primary: ["responsibility", "weaknesses", "adaptability"] },
    { role: "Technical Support Associate", primary: ["communication", "adaptability", "stress"] },
    { role: "Data Analyst", primary: ["strengths", "adaptability", "responsibility"] },
  ],
  MCA: [
    { role: "Software Developer", primary: ["strengths", "adaptability", "responsibility"] },
    { role: "Data Analyst", primary: ["strengths", "adaptability", "responsibility"] },
    { role: "QA Engineer", primary: ["responsibility", "weaknesses", "adaptability"] },
  ],
  "BE|CSE": [
    { role: "Software Engineer", primary: ["strengths", "adaptability", "responsibility"] },
    { role: "QA Engineer", primary: ["responsibility", "weaknesses", "adaptability"] },
    { role: "AI/ML Engineer", primary: ["strengths", "adaptability", "vision"] },
  ],
  "BE|IT": [
    { role: "Software Engineer", primary: ["strengths", "adaptability", "responsibility"] },
    { role: "Network Engineer", primary: ["responsibility", "stress", "adaptability"] },
    { role: "Technical Support Engineer", primary: ["communication", "stress", "adaptability"] },
  ],
  "BE|ECE": [
    { role: "Embedded Systems Engineer", primary: ["strengths", "responsibility", "adaptability"] },
    { role: "Network Engineer", primary: ["responsibility", "stress", "adaptability"] },
  ],
  GENERIC: [
    { role: "Management Trainee", primary: ["motivation", "communication", "adaptability"] },
    { role: "Business Associate", primary: ["responsibility", "communication", "teamwork"] },
    { role: "Operations Associate", primary: ["responsibility", "adaptability", "stress"] },
  ],
};

export function careerKeyFor(degree: string, spec: string) {
  const k1 = `${degree}|${spec}`;
  if (CAREER_DB[k1]) return k1;
  if (CAREER_DB[degree]) return degree;
  const beAlias = degree === "BTech" || degree === "BE" ? `BE|${spec}` : null;
  if (beAlias && CAREER_DB[beAlias]) return beAlias;
  return "GENERIC";
}

export const BANDS = [
  { min: 90, max: 100, label: "Outstanding – Immediate Placement Ready", band: "outstanding" },
  { min: 80, max: 89, label: "Placement Ready", band: "ready" },
  { min: 70, max: 79, label: "Nearly Ready – Needs Some Training", band: "near" },
  { min: 60, max: 69, label: "Focused Skill Development Needed", band: "focus" },
  { min: 0, max: 59, label: "Not Yet Placement Ready", band: "notready" },
];

export const FINAL_RECS = [
  "Recommended for Immediate Placement",
  "Recommended After Skill Development",
  "Recommended for Higher Studies Track",
  "Needs Re-assessment",
];
