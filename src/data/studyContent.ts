import { MCQQuestion, PlanTier, StudyMaterial } from '../types';

export const SUBJECT_LIST = [
  'Physics',
  'Mathematics',
  'Computer Science',
  'Chemistry',
  'Biology',
  'Economics',
] as const;

export const MCQ_BANK: MCQQuestion[] = [
  // Physics
  {
    id: 'phy-e1',
    subject: 'Physics',
    difficulty: 'Easy',
    question: 'Which law states that the rate of change of momentum of a body is directly proportional to the applied net force?',
    options: [
      "Newton's First Law of Motion",
      "Newton's Second Law of Motion",
      "Newton's Third Law of Motion",
      'Law of Conservation of Energy',
    ],
    correctIndex: 1,
    explanation:
      "Newton's Second Law defines net force as F = dp/dt, showing force equals the time rate of change of linear momentum.",
  },
  {
    id: 'phy-e2',
    subject: 'Physics',
    difficulty: 'Easy',
    question: 'What is the SI unit of electrical resistance?',
    options: ['Volt', 'Ampere', 'Ohm', 'Watt'],
    correctIndex: 2,
    explanation:
      "Electrical resistance is measured in Ohms (Ω), defined by Ohm's law R = V / I (1 Volt per 1 Ampere).",
  },
  {
    id: 'phy-m1',
    subject: 'Physics',
    difficulty: 'Medium',
    question: 'When a light ray travels from glass (n = 1.5) into air (n = 1.0), what happens to its speed and wavelength?',
    options: [
      'Both speed and wavelength decrease',
      'Speed increases while wavelength decreases',
      'Both speed and wavelength increase',
      'Speed increases while frequency increases',
    ],
    correctIndex: 2,
    explanation:
      'Frequency stays constant across boundaries. Because v = c/n increases in air, wavelength λ = v/f also increases.',
  },
  {
    id: 'phy-h1',
    subject: 'Physics',
    difficulty: 'Hard',
    question: 'In a Carnot heat engine operating between 600 K and 300 K, what is the maximum theoretical thermal efficiency?',
    options: ['25%', '50%', '66.7%', '75%'],
    correctIndex: 1,
    explanation:
      'Carnot efficiency is η = 1 - (T_cold / T_hot) = 1 - (300 / 600) = 0.50, or 50%.',
  },

  // Mathematics
  {
    id: 'math-e1',
    subject: 'Mathematics',
    difficulty: 'Easy',
    question: 'What is the derivative of f(x) = 5x³ - 4x + 9 with respect to x?',
    options: ['15x² - 4', '15x³ - 4', '5x² - 4x', '15x² + 9'],
    correctIndex: 0,
    explanation:
      'Applying the power rule d/dx(xⁿ) = n·xⁿ⁻¹ gives 15x² - 4, while the derivative of the constant 9 is 0.',
  },
  {
    id: 'math-m1',
    subject: 'Mathematics',
    difficulty: 'Medium',
    question: 'If matrix A is a 2×2 matrix with det(A) = 4, what is the value of det(3A)?',
    options: ['12', '24', '36', '64'],
    correctIndex: 2,
    explanation:
      'For an n×n matrix, det(kA) = kⁿ · det(A). Here n = 2 and k = 3, so det(3A) = 3² × 4 = 9 × 4 = 36.',
  },
  {
    id: 'math-m2',
    subject: 'Mathematics',
    difficulty: 'Medium',
    question: 'What is the definite integral ∫₀¹ 3x² dx?',
    options: ['1', '2', '3', '1/3'],
    correctIndex: 0,
    explanation:
      'The antiderivative of 3x² is x³. Evaluating from 0 to 1 gives 1³ - 0³ = 1.',
  },
  {
    id: 'math-h1',
    subject: 'Mathematics',
    difficulty: 'Hard',
    question: 'Which condition guarantees that a continuous function f on [a, b] has at least one root in (a, b)?',
    options: [
      'f(a) + f(b) = 0 only',
      'f(a) and f(b) have opposite signs (f(a)·f(b) < 0)',
      'f is differentiable at x = a',
      'f′(x) > 0 across [a, b]',
    ],
    correctIndex: 1,
    explanation:
      'By the Intermediate Value Theorem (Bolzano’s theorem), a continuous function changing sign over [a, b] must cross zero inside (a, b).',
  },

  // Computer Science
  {
    id: 'cs-e1',
    subject: 'Computer Science',
    difficulty: 'Easy',
    question: 'What is the worst-case time complexity of binary search on a sorted array of n elements?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
    correctIndex: 1,
    explanation:
      'Binary search halves the remaining search interval at each comparison, giving O(log n) worst-case time complexity.',
  },
  {
    id: 'cs-m1',
    subject: 'Computer Science',
    difficulty: 'Medium',
    question: 'Which data structure is used to perform Breadth-First Search (BFS) on a graph?',
    options: ['Stack', 'Queue', 'Min-Heap', 'Disjoint Set'],
    correctIndex: 1,
    explanation:
      'BFS explores vertices level by level using a FIFO Queue to visit neighbors in discovery order.',
  },
  {
    id: 'cs-m2',
    subject: 'Computer Science',
    difficulty: 'Medium',
    question: 'In relational databases, which normal form eliminates transitive dependencies of non-key attributes?',
    options: ['First Normal Form (1NF)', 'Second Normal Form (2NF)', 'Third Normal Form (3NF)', 'Unnormalized Form'],
    correctIndex: 2,
    explanation:
      '3NF requires the relation to be in 2NF and have no transitive functional dependencies from non-prime attributes to candidate keys.',
  },
  {
    id: 'cs-h1',
    subject: 'Computer Science',
    difficulty: 'Hard',
    question: 'Which TCP mechanism prevents a fast sender from overwhelming a slow receiver’s buffer?',
    options: [
      'DNS Round-Robin',
      'Sliding Window Flow Control (rwnd)',
      'ARP Resolution',
      'CIDR Subnetting',
    ],
    correctIndex: 1,
    explanation:
      'TCP uses the advertised receiver window (rwnd) in sliding-window flow control so the sender never exceeds the receiver’s available buffer.',
  },

  // Chemistry
  {
    id: 'chem-e1',
    subject: 'Chemistry',
    difficulty: 'Easy',
    question: 'What is the pH of a neutral aqueous solution at 25°C?',
    options: ['0', '5', '7', '14'],
    correctIndex: 2,
    explanation:
      'At 25°C, pure water has [H⁺] = 10⁻⁷ M, giving pH = -log(10⁻⁷) = 7.',
  },
  {
    id: 'chem-m1',
    subject: 'Chemistry',
    difficulty: 'Medium',
    question: 'Which hybridization describes the carbon atoms in ethene (C₂H₄)?',
    options: ['sp', 'sp²', 'sp³', 'sp³d'],
    correctIndex: 1,
    explanation:
      'Each carbon in ethene forms three sigma bonds and one pi bond, corresponding to trigonal planar sp² hybridization.',
  },
  {
    id: 'chem-h1',
    subject: 'Chemistry',
    difficulty: 'Hard',
    question: 'According to Le Chatelier’s principle, increasing pressure on N₂(g) + 3H₂(g) ⇌ 2NH₃(g) shifts equilibrium:',
    options: [
      'Toward reactants (left)',
      'Toward ammonia product (right)',
      'No shift occurs',
      'Only increases the equilibrium constant Kc',
    ],
    correctIndex: 1,
    explanation:
      'Higher pressure favors the side with fewer gas moles: 4 moles on the left vs. 2 moles on the right, shifting equilibrium toward NH₃.',
  },

  // Biology
  {
    id: 'bio-e1',
    subject: 'Biology',
    difficulty: 'Easy',
    question: 'Which organelle is responsible for producing most cellular ATP via oxidative phosphorylation?',
    options: ['Golgi Apparatus', 'Mitochondrion', 'Lysosome', 'Smooth Endoplasmic Reticulum'],
    correctIndex: 1,
    explanation:
      'Mitochondria house the electron transport chain and ATP synthase across their inner membrane to generate cellular ATP.',
  },
  {
    id: 'bio-m1',
    subject: 'Biology',
    difficulty: 'Medium',
    question: 'During DNA replication, which enzyme synthesizes the new DNA strand in the 5′ to 3′ direction?',
    options: ['Helicase', 'DNA Polymerase', 'Ligase', 'Topoisomerase'],
    correctIndex: 1,
    explanation:
      'DNA Polymerase catalyzes phosphodiester bond formation by adding dNTPs to the free 3′-OH end, extending 5′ to 3′.',
  },
  {
    id: 'bio-h1',
    subject: 'Biology',
    difficulty: 'Hard',
    question: 'Where do the light-independent reactions (Calvin Cycle) take place inside a plant chloroplast?',
    options: ['Thylakoid lumen', 'Stroma', 'Outer chloroplast membrane', 'Cytosol'],
    correctIndex: 1,
    explanation:
      'Carbon fixation via RuBisCO and the Calvin Cycle occur in the aqueous stroma surrounding the thylakoid stacks.',
  },

  // Economics
  {
    id: 'econ-e1',
    subject: 'Economics',
    difficulty: 'Easy',
    question: 'What does Opportunity Cost represent in microeconomics?',
    options: [
      'Total accounting cash spent',
      'Value of the next best foregone alternative',
      'Fixed overhead cost per unit',
      'Government tax subsidy',
    ],
    correctIndex: 1,
    explanation:
      'Opportunity cost measures the benefit given up by choosing one alternative over the next highest-valued alternative.',
  },
  {
    id: 'econ-m1',
    subject: 'Economics',
    difficulty: 'Medium',
    question: 'If price elasticity of demand is |Ed| = 2.4, how is the demand for that good classified?',
    options: ['Perfectly inelastic', 'Unit elastic', 'Price elastic', 'Inelastic'],
    correctIndex: 2,
    explanation:
      'When |Ed| > 1, percentage quantity demanded responds more than proportionally to price changes, so demand is elastic.',
  },
  {
    id: 'econ-h1',
    subject: 'Economics',
    difficulty: 'Hard',
    question: 'Which central bank tool directly reduces commercial bank reserves to curb high inflation?',
    options: [
      'Open market sale of government securities',
      'Lowering the discount rate',
      'Decreasing the reserve requirement ratio',
      'Purchasing long-term corporate bonds',
    ],
    correctIndex: 0,
    explanation:
      'Selling government bonds absorbs cash reserves from the banking system, tightening money supply and raising short-term interest rates.',
  },
];

export const STUDY_MATERIALS: StudyMaterial[] = [
  {
    id: 'mat-phy-thermo',
    title: 'Laws of Thermodynamics & Carnot Cycles',
    subject: 'Physics',
    chapter: 'Chapter 4 · Thermal Physics',
    level: 'College',
    category: 'Subject Notes',
    pages: 14,
    updatedLabel: 'Updated Dec 2026',
    summary:
      'Concise derivations of the Zeroth, First, and Second Laws, PV diagrams for isothermal/adiabatic processes, and Carnot engine efficiency proofs.',
    sections: [
      {
        heading: '1. First Law of Thermodynamics',
        points: [
          'Energy conservation in thermodynamic systems: dQ = dU + dW.',
          'For an ideal gas, internal energy U depends solely on absolute temperature T.',
          'Isochoric (dV = 0): dQ = nCv dT; Isobaric: W = P(V2 - V1).',
        ],
      },
      {
        heading: '2. Second Law & Entropy',
        points: [
          'Kelvin-Planck and Clausius statements are thermodynamically equivalent.',
          'Entropy change ΔS = ∫ dQ_rev / T ≥ 0 for any isolated process.',
          'Carnot cycle efficiency η = 1 - Tc / Th depends only on reservoir temperatures.',
        ],
      },
    ],
  },
  {
    id: 'mat-math-calc',
    title: 'Integration Techniques & Differential Equations',
    subject: 'Mathematics',
    chapter: 'Chapter 7 · Integral Calculus',
    level: 'University',
    category: 'Chapter Resources',
    pages: 19,
    updatedLabel: 'Updated Nov 2026',
    summary:
      'Step-by-step reference covering integration by parts, partial fractions, trigonometric substitution, and first-order linear ODEs.',
    sections: [
      {
        heading: '1. Integration by Parts (LIATE Rule)',
        points: [
          'Formula: ∫ u dv = uv - ∫ v du.',
          'Choose u using LIATE priority: Logarithmic, Inverse trig, Algebraic, Trigonometric, Exponential.',
          'Tabular method speeds up repeated integration of xⁿ eᵃˣ.',
        ],
      },
      {
        heading: '2. First-Order Linear Differential Equations',
        points: [
          'Standard form: dy/dx + P(x)y = Q(x).',
          'Integrating factor μ(x) = exp(∫ P(x) dx).',
          'General solution: y·μ(x) = ∫ Q(x)·μ(x) dx + C.',
        ],
      },
    ],
  },
  {
    id: 'mat-cs-dsa',
    title: 'Trees, Graphs & Dynamic Programming Patterns',
    subject: 'Computer Science',
    chapter: 'Module 5 · Algorithms & Data Structures',
    level: 'University',
    category: 'Important Questions',
    pages: 22,
    updatedLabel: 'Updated Dec 2026',
    summary:
      'Top 25 university exam and technical interview problems covering BFS/DFS, Dijkstra shortest path, topological sort, and 0/1 knapsack.',
    sections: [
      {
        heading: '1. Core Graph Algorithms',
        points: [
          'BFS uses a Queue in O(V + E) for unweighted shortest paths.',
          'Dijkstra requires non-negative edge weights and runs in O((V + E) log V) with a min-heap.',
          'Kahn’s algorithm detects cycles in directed graphs via in-degree ordering.',
        ],
      },
      {
        heading: '2. High-Yield Exam Questions',
        points: [
          'Prove why greedy choice fails for 0/1 Knapsack but works for Fractional Knapsack.',
          'Trace Bellman-Ford for negative weight cycle detection on a 5-vertex directed graph.',
          'Compare memoization (top-down) vs. tabulation (bottom-up) space optimization.',
        ],
      },
    ],
  },
  {
    id: 'mat-chem-organic',
    title: 'Organic Reaction Mechanisms: SN1, SN2, E1 & E2',
    subject: 'Chemistry',
    chapter: 'Unit 6 · Haloalkanes & Stereochemistry',
    level: 'School',
    category: 'Subject Notes',
    pages: 11,
    updatedLabel: 'Updated Nov 2026',
    summary:
      'Comparison matrix of nucleophilic substitution and elimination reactions, solvent effects, carbocation stability, and Walden inversion.',
    sections: [
      {
        heading: '1. SN2 vs. SN1 Key Contrasts',
        points: [
          'SN2: Concerted single step, rate = k[R-X][Nu], 100% inversion of configuration, favored by primary substrates and polar aprotic solvents.',
          'SN1: Two-step via planar carbocation, rate = k[R-X], racemic mixture, favored by tertiary substrates and polar protic solvents.',
        ],
      },
      {
        heading: '2. Elimination Rules',
        points: [
          'E2 requires anti-periplanar β-hydrogen and strong base; follows Zaitsev’s rule unless sterically hindered.',
          'E1 shares the carbocation intermediate with SN1 and is accelerated by heat.',
        ],
      },
    ],
  },
  {
    id: 'mat-bio-genetics',
    title: 'Molecular Genetics & Gene Expression Paper',
    subject: 'Biology',
    chapter: 'Previous-Year Set · 2025 Final Exam',
    level: 'College',
    category: 'Previous-Year Papers',
    pages: 16,
    updatedLabel: '2025 Board / Univ Paper',
    summary:
      'Solved previous-year question paper featuring lac operon regulation, transcription/translation checkpoints, and pedigree analysis.',
    sections: [
      {
        heading: 'Section A · Short Answer Questions (3 Marks Each)',
        points: [
          'Q1: Differentiate leading and lagging strand synthesis during semiconservative DNA replication.',
          'Q2: Explain how allolactose acts as an inducer in the prokaryotic lac operon.',
          'Q3: State the role of 5′ capping and poly-A tailing in eukaryotic mRNA stability.',
        ],
      },
      {
        heading: 'Section B · Long Analytical Problems (8 Marks Each)',
        points: [
          'Q4: Construct a dihybrid Punnett cross and test for independent assortment using chi-square.',
          'Q5: Trace translation initiation, elongation (A, P, E sites), and stop-codon release factors.',
        ],
      },
    ],
  },
  {
    id: 'mat-econ-macro',
    title: 'Macroeconomic Policy & IS-LM Framework',
    subject: 'Economics',
    chapter: 'Previous-Year Set · 2024–2025',
    level: 'University',
    category: 'Previous-Year Papers',
    pages: 12,
    updatedLabel: '2024–2025 Archive',
    summary:
      'Annotated previous-year university paper analyzing fiscal multipliers, monetary transmission, Phillips curve trade-offs, and open-economy exchange rates.',
    sections: [
      {
        heading: 'Part I · Fiscal vs. Monetary Policy',
        points: [
          'Government spending multiplier: 1 / (1 - MPC(1 - t)).',
          'Crowding-out occurs when expansionary fiscal deficits drive up interest rates, dampening private investment.',
        ],
      },
      {
        heading: 'Part II · Important Questions for Revision',
        points: [
          'Derive the slope of the IS curve and explain what shifts it rightward.',
          'Analyze liquidity trap conditions where monetary policy loses traction.',
        ],
      },
    ],
  },
];

export interface PlanDefinition {
  id: PlanTier;
  name: string;
  audience: string;
  monthlyPrice: string;
  annualPrice: string;
  dailyAiLimit: number;
  pdfAccess: string;
  mcqLimitLabel: string;
  analyticsLabel: string;
  features: string[];
}

export const SUBSCRIPTION_PLANS: PlanDefinition[] = [
  {
    id: 'free',
    name: 'Free',
    audience: 'For getting started with core study tools',
    monthlyPrice: '$0',
    annualPrice: '$0',
    dailyAiLimit: 5,
    pdfAccess: 'Text-only summaries (up to 3/day)',
    mcqLimitLabel: 'Curated subject MCQs',
    analyticsLabel: 'Basic study hours & quiz score summary',
    features: [
      '5 AI study generations per day',
      'English & Hindi language support',
      'Curated subject-wise MCQ practice',
      'Downloadable study material PDFs',
      'Local browser profile & note saving',
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    audience: 'For active school & college exam preparation',
    monthlyPrice: '$9',
    annualPrice: '$7',
    dailyAiLimit: 40,
    pdfAccess: 'Full PDF upload & multimodal summarization',
    mcqLimitLabel: 'Unlimited curated + AI-generated MCQs',
    analyticsLabel: 'Subject accuracy trends & streak tracking',
    features: [
      '40 AI study generations per day',
      'Direct PDF upload & deep summarization',
      'Unlimited custom AI MCQ test generation',
      'Interactive flashcard decks & 7-day plans',
      'Export AI notes as formatted PDFs',
    ],
  },
  {
    id: 'premium',
    name: 'Premium',
    audience: 'For university honors & competitive exam mastery',
    monthlyPrice: '$19',
    annualPrice: '$15',
    dailyAiLimit: 999,
    pdfAccess: 'Unlimited PDF uploads & multi-chapter packs',
    mcqLimitLabel: 'Unlimited adaptive difficulty MCQs',
    analyticsLabel: 'Advanced mastery analytics & personalized roadmaps',
    features: [
      'Unlimited daily AI generations across all 7 tools',
      'Priority multi-step doubt & exam-answer coaching',
      'Personalized adaptive study roadmap recommendations',
      'Advanced subject-by-subject mastery diagnostics',
      'Full archive of previous-year paper packs',
    ],
  },
];
