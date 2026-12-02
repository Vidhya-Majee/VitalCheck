export const GEN_HEALTH_OPTIONS = [
  { value: 1, label: '1 — Excellent' },
  { value: 2, label: '2 — Very Good' },
  { value: 3, label: '3 — Good' },
  { value: 4, label: '4 — Fair' },
  { value: 5, label: '5 — Poor' },
];

export const AGE_BRACKET_OPTIONS = [
  { value: 1, label: '18 – 24 years' },
  { value: 2, label: '25 – 29 years' },
  { value: 3, label: '30 – 34 years' },
  { value: 4, label: '35 – 39 years' },
  { value: 5, label: '40 – 44 years' },
  { value: 6, label: '45 – 49 years' },
  { value: 7, label: '50 – 54 years' },
  { value: 8, label: '55 – 59 years' },
  { value: 9, label: '60 – 64 years' },
  { value: 10, label: '65 – 69 years' },
  { value: 11, label: '70 – 74 years' },
  { value: 12, label: '75 – 79 years' },
  { value: 13, label: '80+ years' },
];

export const SEX_OPTIONS = [
  { value: 0, label: 'Female' },
  { value: 1, label: 'Male' },
];

export const EDUCATION_OPTIONS = [
  { value: 1, label: 'Never attended school / Kindergarten' },
  { value: 2, label: 'Elementary (Grades 1–8)' },
  { value: 3, label: 'Some high school (Grades 9–11)' },
  { value: 4, label: 'High school graduate / GED' },
  { value: 5, label: 'Some college or technical school' },
  { value: 6, label: 'College graduate (4+ years)' },
];

export const INCOME_OPTIONS = [
  { value: 1, label: 'Less than $10,000' },
  { value: 2, label: '$10,000 – $14,999' },
  { value: 3, label: '$15,000 – $19,999' },
  { value: 4, label: '$20,000 – $24,999' },
  { value: 5, label: '$25,000 – $34,999' },
  { value: 6, label: '$35,000 – $49,999' },
  { value: 7, label: '$50,000 – $74,999' },
  { value: 8, label: '$75,000 or more' },
];

export const DEFAULT_SHARED_FIELDS = {
  HighBP: 0,
  HighChol: 0,
  CholCheck: 1,
  BMI: 25,
  Smoker: 0,
  Stroke: 0,
  PhysActivity: 1,
  Fruits: 1,
  Veggies: 1,
  HvyAlcoholConsump: 0,
  AnyHealthcare: 1,
  NoDocbcCost: 0,
  GenHlth: 2,
  MentHlth: 0,
  PhysHlth: 0,
  DiffWalk: 0,
  Sex: 1,
  Age: 5,
  Education: 4,
  Income: 5,
};

export const SAMPLE_HEALTHY = {
  ...DEFAULT_SHARED_FIELDS,
  BMI: 22,
  GenHlth: 1,
  Age: 3,
  PhysActivity: 1,
  Fruits: 1,
  Veggies: 1,
  Education: 6,
  Income: 7,
};

export const SAMPLE_HIGH_RISK = {
  ...DEFAULT_SHARED_FIELDS,
  HighBP: 1,
  HighChol: 1,
  BMI: 34,
  Smoker: 1,
  PhysActivity: 0,
  Fruits: 0,
  Veggies: 0,
  GenHlth: 4,
  MentHlth: 10,
  PhysHlth: 12,
  DiffWalk: 1,
  Age: 10,
  Education: 3,
  Income: 3,
};
