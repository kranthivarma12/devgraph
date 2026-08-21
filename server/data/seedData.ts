 /**
 * DevGraph - Graph Seed Dataset
 *
 * IMPORTANT:
 * This file contains DATA ONLY.
 *
 * Database connection/seeding logic belongs in:
 *   server/db/cognodb.ts
 *   server/db/seedRepository.ts
 *
 * Exports used by the seed repository:
 *   domains
 *   companies
 *   roles
 *   technologies
 *   skills
 *   projects
 *   developers
 *   relationships
 *
 * Dataset:
 *   90+ nodes
 *   300+ relationships
 */

/* =========================================================
 * DOMAIN NODES
 * ======================================================= */

export const domains = [
  {
    id: "domain-software-engineering",
    name: "Software Engineering",
    description: "Application and software product engineering",
  },
  {
    id: "domain-web-development",
    name: "Web Development",
    description: "Modern frontend and backend web applications",
  },
  {
    id: "domain-mobile-development",
    name: "Mobile Development",
    description: "Native and cross-platform mobile applications",
  },
  {
    id: "domain-cloud-computing",
    name: "Cloud Computing",
    description: "Cloud infrastructure and distributed systems",
  },
  {
    id: "domain-data-science",
    name: "Data Science",
    description: "Data analysis, machine learning and predictive systems",
  },
  {
    id: "domain-artificial-intelligence",
    name: "Artificial Intelligence",
    description: "AI and intelligent software systems",
  },
  {
    id: "domain-devops",
    name: "DevOps",
    description: "Automation, deployment and infrastructure engineering",
  },
  {
    id: "domain-cybersecurity",
    name: "Cybersecurity",
    description: "Application and infrastructure security",
  },
];

/* =========================================================
 * COMPANY NODES
 * ======================================================= */

export const companies = [
  {
    id: "company-google",
    name: "Google",
    industry: "Technology",
  },
  {
    id: "company-microsoft",
    name: "Microsoft",
    industry: "Technology",
  },
  {
    id: "company-amazon",
    name: "Amazon",
    industry: "Cloud and E-Commerce",
  },
  {
    id: "company-meta",
    name: "Meta",
    industry: "Social Technology",
  },
  {
    id: "company-ibm",
    name: "IBM",
    industry: "Enterprise Technology",
  },
  {
    id: "company-tcs",
    name: "TCS",
    industry: "IT Services",
  },
  {
    id: "company-infosys",
    name: "Infosys",
    industry: "IT Services",
  },
  {
    id: "company-capgemini",
    name: "Capgemini",
    industry: "Technology Consulting",
  },
  {
    id: "company-wexa",
    name: "Wexa",
    industry: "AI Technology",
  },
  {
    id: "company-devgraph",
    name: "DevGraph Labs",
    industry: "Developer Technology",
  },
];

/* =========================================================
 * ROLE NODES
 * ======================================================= */

export const roles = [
  {
    id: "role-react-native",
    name: "React Native Developer",
    description: "Build cross-platform mobile applications",
  },
  {
    id: "role-react-developer",
    name: "React Developer",
    description: "Build modern React web applications",
  },
  {
    id: "role-frontend-developer",
    name: "Frontend Developer",
    description: "Build responsive user interfaces",
  },
  {
    id: "role-backend-developer",
    name: "Backend Developer",
    description: "Build APIs and backend services",
  },
  {
    id: "role-full-stack-developer",
    name: "Full Stack Developer",
    description: "Build complete web applications",
  },
  {
    id: "role-node-developer",
    name: "Node.js Developer",
    description: "Build scalable Node.js backend systems",
  },
  {
    id: "role-python-developer",
    name: "Python Developer",
    description: "Build Python applications and services",
  },
  {
    id: "role-software-engineer",
    name: "Software Engineer",
    description: "Design and develop software systems",
  },
  {
    id: "role-cloud-engineer",
    name: "Cloud Engineer",
    description: "Build and operate cloud infrastructure",
  },
  {
    id: "role-devops-engineer",
    name: "DevOps Engineer",
    description: "Automate software delivery and infrastructure",
  },
  {
    id: "role-data-scientist",
    name: "Data Scientist",
    description: "Analyze data and build predictive models",
  },
  {
    id: "role-ai-engineer",
    name: "AI Engineer",
    description: "Build AI-powered applications",
  },
];

/* =========================================================
 * TECHNOLOGY NODES
 * ======================================================= */

export const technologies = [
  {
    id: "tech-react",
    name: "React",
    category: "Frontend",
  },
  {
    id: "tech-react-native",
    name: "React Native",
    category: "Mobile",
  },
  {
    id: "tech-typescript",
    name: "TypeScript",
    category: "Programming Language",
  },
  {
    id: "tech-javascript",
    name: "JavaScript",
    category: "Programming Language",
  },
  {
    id: "tech-node",
    name: "Node.js",
    category: "Backend",
  },
  {
    id: "tech-express",
    name: "Express.js",
    category: "Backend",
  },
  {
    id: "tech-python",
    name: "Python",
    category: "Programming Language",
  },
  {
    id: "tech-java",
    name: "Java",
    category: "Programming Language",
  },
  {
    id: "tech-php",
    name: "PHP",
    category: "Programming Language",
  },
  {
    id: "tech-laravel",
    name: "Laravel",
    category: "Backend",
  },
  {
    id: "tech-mysql",
    name: "MySQL",
    category: "Database",
  },
  {
    id: "tech-mongodb",
    name: "MongoDB",
    category: "Database",
  },
  {
    id: "tech-couchdb",
    name: "CouchDB",
    category: "Database",
  },
  {
    id: "tech-pouchdb",
    name: "PouchDB",
    category: "Database",
  },
  {
    id: "tech-aws",
    name: "AWS",
    category: "Cloud",
  },
  {
    id: "tech-docker",
    name: "Docker",
    category: "DevOps",
  },
  {
    id: "tech-github-actions",
    name: "GitHub Actions",
    category: "CI/CD",
  },
  {
    id: "tech-kubernetes",
    name: "Kubernetes",
    category: "Cloud Native",
  },
  {
    id: "tech-flask",
    name: "Flask",
    category: "Backend",
  },
  {
    id: "tech-xgboost",
    name: "XGBoost",
    category: "Machine Learning",
  },
];

/* =========================================================
 * SKILL NODES
 * ======================================================= */

export const skills = [
  {
    id: "skill-dom",
    name: "DOM Manipulation",
    category: "Frontend",
  },
  {
    id: "skill-async",
    name: "Asynchronous Programming",
    category: "JavaScript",
  },
  {
    id: "skill-component-design",
    name: "Component Design",
    category: "Frontend",
  },
  {
    id: "skill-react-hooks",
    name: "React Hooks",
    category: "React",
  },
  {
    id: "skill-state-management",
    name: "State Management",
    category: "Frontend",
  },
  {
    id: "skill-typescript",
    name: "TypeScript Programming",
    category: "Programming",
  },
  {
    id: "skill-api-development",
    name: "REST API Development",
    category: "Backend",
  },
  {
    id: "skill-node-backend",
    name: "Node.js Backend Development",
    category: "Backend",
  },
  {
    id: "skill-express",
    name: "Express API Development",
    category: "Backend",
  },
  {
    id: "skill-database-design",
    name: "Database Design",
    category: "Database",
  },
  {
    id: "skill-sql",
    name: "SQL",
    category: "Database",
  },
  {
    id: "skill-mongodb",
    name: "MongoDB Development",
    category: "Database",
  },
  {
    id: "skill-authentication",
    name: "Authentication",
    category: "Security",
  },
  {
    id: "skill-testing",
    name: "Software Testing",
    category: "Engineering",
  },
  {
    id: "skill-git",
    name: "Git",
    category: "Engineering",
  },
  {
    id: "skill-github",
    name: "GitHub",
    category: "Engineering",
  },
  {
    id: "skill-docker",
    name: "Containerization",
    category: "DevOps",
  },
  {
    id: "skill-ci-cd",
    name: "CI/CD",
    category: "DevOps",
  },
  {
    id: "skill-aws",
    name: "AWS Cloud",
    category: "Cloud",
  },
  {
    id: "skill-cloud-architecture",
    name: "Cloud Architecture",
    category: "Cloud",
  },
  {
    id: "skill-python",
    name: "Python Programming",
    category: "Programming",
  },
  {
    id: "skill-machine-learning",
    name: "Machine Learning",
    category: "AI",
  },
  {
    id: "skill-data-analysis",
    name: "Data Analysis",
    category: "Data Science",
  },
  {
    id: "skill-rest",
    name: "REST Architecture",
    category: "Backend",
  },
  {
    id: "skill-system-design",
    name: "System Design",
    category: "Architecture",
  },
  {
    id: "skill-debugging",
    name: "Debugging",
    category: "Engineering",
  },
  {
    id: "skill-responsive-design",
    name: "Responsive Design",
    category: "Frontend",
  },
  {
    id: "skill-mobile-ui",
    name: "Mobile UI Development",
    category: "Mobile",
  },
  {
    id: "skill-offline-first",
    name: "Offline First Architecture",
    category: "Mobile",
  },
  {
    id: "skill-security",
    name: "Application Security",
    category: "Security",
  },
];

/* =========================================================
 * PROJECT NODES
 * ======================================================= */

export const projects = [
  {
    id: "project-techtalk",
    name: "TechTalkApp",
    description: "Presentation slot booking platform",
  },
  {
    id: "project-job-portal",
    name: "Job Assessment Portal",
    description: "Full stack recruitment assessment platform",
  },
  {
    id: "project-devsecops",
    name: "DevSecOps Blue Green Pipeline",
    description: "AWS CI/CD deployment pipeline",
  },
  {
    id: "project-ransomware",
    name: "Ransomware Detection Tool",
    description: "Machine learning based ransomware detection",
  },
  {
    id: "project-real-estate",
    name: "Real Estate Property Listing",
    description: "Property listing web application",
  },
  {
    id: "project-crop-yield",
    name: "Crop Yield Prediction",
    description: "Machine learning crop yield prediction",
  },
  {
    id: "project-ai-resume",
    name: "AI Resume Analyzer",
    description: "AI powered resume analysis platform",
  },
  {
    id: "project-developer-graph",
    name: "Developer Knowledge Graph",
    description: "Graph based developer skill discovery",
  },
  {
    id: "project-task-manager",
    name: "Team Task Manager",
    description: "Collaborative task management platform",
  },
  {
    id: "project-ecommerce",
    name: "E-Commerce Platform",
    description: "Full stack online shopping application",
  },
  {
    id: "project-chat",
    name: "Realtime Chat Platform",
    description: "Realtime messaging application",
  },
  {
    id: "project-monitoring",
    name: "Cloud Monitoring Dashboard",
    description: "Cloud infrastructure monitoring dashboard",
  },
];

/* =========================================================
 * DEVELOPER NODES
 * ======================================================= */

export const developers = [
  {
    id: "dev-alex",
    name: "Alex Johnson",
    experienceYears: 5,
    location: "Hyderabad",
  },
  {
    id: "dev-priya",
    name: "Priya Sharma",
    experienceYears: 4,
    location: "Bengaluru",
  },
  {
    id: "dev-arjun",
    name: "Arjun Reddy",
    experienceYears: 3,
    location: "Hyderabad",
  },
  {
    id: "dev-meera",
    name: "Meera Nair",
    experienceYears: 6,
    location: "Chennai",
  },
  {
    id: "dev-rohan",
    name: "Rohan Kumar",
    experienceYears: 5,
    location: "Pune",
  },
  {
    id: "dev-ananya",
    name: "Ananya Rao",
    experienceYears: 3,
    location: "Hyderabad",
  },
  {
    id: "dev-vikram",
    name: "Vikram Singh",
    experienceYears: 7,
    location: "Delhi",
  },
  {
    id: "dev-neha",
    name: "Neha Patel",
    experienceYears: 4,
    location: "Mumbai",
  },
];

/* =========================================================
 * RELATIONSHIP HELPERS
 * ======================================================= */

type Relationship = {
  source: string;
  target: string;
  type:
    | "RELATED_TO"
    | "REQUIRES"
    | "PREREQUISITE_OF";
  properties?: Record<string, unknown>;
};

const relationships: Relationship[] = [];

function addRelationship(
  source: string,
  target: string,
  type: Relationship["type"]
): void {
  relationships.push({
    source,
    target,
    type,
  });
}

/* =========================================================
 * DOMAIN -> COMPANY
 * ======================================================= */

companies.forEach((company, index) => {
  const domain =
    domains[index % domains.length];

  addRelationship(
    domain.id,
    company.id,
    "RELATED_TO"
  );
});

/* =========================================================
 * COMPANY -> ROLE
 * ======================================================= */

roles.forEach((role, index) => {
  const company =
    companies[index % companies.length];

  addRelationship(
    company.id,
    role.id,
    "REQUIRES"
  );
});

/* =========================================================
 * ROLE -> TECHNOLOGY
 * ======================================================= */

const roleTechnologyMap: Record<
  string,
  string[]
> = {
  "role-react-native": [
    "tech-react-native",
    "tech-react",
    "tech-typescript",
    "tech-javascript",
    "tech-node",
  ],

  "role-react-developer": [
    "tech-react",
    "tech-typescript",
    "tech-javascript",
    "tech-node",
  ],

  "role-frontend-developer": [
    "tech-react",
    "tech-typescript",
    "tech-javascript",
  ],

  "role-backend-developer": [
    "tech-node",
    "tech-express",
    "tech-python",
    "tech-mysql",
    "tech-mongodb",
  ],

  "role-full-stack-developer": [
    "tech-react",
    "tech-node",
    "tech-express",
    "tech-typescript",
    "tech-mongodb",
    "tech-mysql",
  ],

  "role-node-developer": [
    "tech-node",
    "tech-express",
    "tech-typescript",
    "tech-mongodb",
    "tech-mysql",
  ],

  "role-python-developer": [
    "tech-python",
    "tech-flask",
    "tech-mysql",
    "tech-mongodb",
  ],

  "role-software-engineer": [
    "tech-java",
    "tech-python",
    "tech-javascript",
    "tech-typescript",
    "tech-node",
  ],

  "role-cloud-engineer": [
    "tech-aws",
    "tech-docker",
    "tech-kubernetes",
    "tech-node",
  ],

  "role-devops-engineer": [
    "tech-aws",
    "tech-docker",
    "tech-kubernetes",
    "tech-github-actions",
  ],

  "role-data-scientist": [
    "tech-python",
    "tech-xgboost",
    "tech-mysql",
  ],

  "role-ai-engineer": [
    "tech-python",
    "tech-xgboost",
    "tech-flask",
    "tech-aws",
  ],
};

for (const role of roles) {
  const techIds =
    roleTechnologyMap[role.id] ?? [];

  for (const techId of techIds) {
    addRelationship(
      role.id,
      techId,
      "REQUIRES"
    );
  }
}

/* =========================================================
 * TECHNOLOGY -> SKILL
 * ======================================================= */

const technologySkillMap: Record<
  string,
  string[]
> = {
  "tech-react": [
    "skill-dom",
    "skill-component-design",
    "skill-react-hooks",
    "skill-state-management",
    "skill-responsive-design",
  ],

  "tech-react-native": [
    "skill-component-design",
    "skill-state-management",
    "skill-mobile-ui",
    "skill-offline-first",
  ],

  "tech-typescript": [
    "skill-typescript",
    "skill-debugging",
    "skill-system-design",
  ],

  "tech-javascript": [
    "skill-dom",
    "skill-async",
    "skill-debugging",
  ],

  "tech-node": [
    "skill-node-backend",
    "skill-api-development",
    "skill-async",
    "skill-rest",
    "skill-authentication",
  ],

  "tech-express": [
    "skill-express",
    "skill-api-development",
    "skill-rest",
    "skill-authentication",
  ],

  "tech-python": [
    "skill-python",
    "skill-data-analysis",
    "skill-machine-learning",
    "skill-debugging",
  ],

  "tech-java": [
    "skill-api-development",
    "skill-database-design",
    "skill-testing",
    "skill-system-design",
  ],

  "tech-php": [
    "skill-api-development",
    "skill-database-design",
    "skill-testing",
  ],

  "tech-laravel": [
    "skill-api-development",
    "skill-rest",
    "skill-database-design",
    "skill-authentication",
  ],

  "tech-mysql": [
    "skill-sql",
    "skill-database-design",
  ],

  "tech-mongodb": [
    "skill-mongodb",
    "skill-database-design",
  ],

  "tech-couchdb": [
    "skill-database-design",
    "skill-offline-first",
  ],

  "tech-pouchdb": [
    "skill-offline-first",
    "skill-database-design",
  ],

  "tech-aws": [
    "skill-aws",
    "skill-cloud-architecture",
    "skill-security",
  ],

  "tech-docker": [
    "skill-docker",
    "skill-ci-cd",
    "skill-system-design",
  ],

  "tech-github-actions": [
    "skill-github",
    "skill-ci-cd",
    "skill-git",
  ],

  "tech-kubernetes": [
    "skill-cloud-architecture",
    "skill-docker",
    "skill-ci-cd",
  ],

  "tech-flask": [
    "skill-python",
    "skill-api-development",
    "skill-rest",
  ],

  "tech-xgboost": [
    "skill-python",
    "skill-machine-learning",
    "skill-data-analysis",
  ],
};

for (const technology of technologies) {
  const skillIds =
    technologySkillMap[
      technology.id
    ] ?? [];

  for (const skillId of skillIds) {
    addRelationship(
      technology.id,
      skillId,
      "PREREQUISITE_OF"
    );
  }
}

/* =========================================================
 * PROJECT -> TECHNOLOGY
 * ======================================================= */

const projectTechnologyMap: Record<
  string,
  string[]
> = {
  "project-techtalk": [
    "tech-react-native",
    "tech-node",
    "tech-couchdb",
    "tech-pouchdb",
    "tech-typescript",
  ],

  "project-job-portal": [
    "tech-php",
    "tech-laravel",
    "tech-mysql",
    "tech-python",
  ],

  "project-devsecops": [
    "tech-aws",
    "tech-docker",
    "tech-github-actions",
    "tech-kubernetes",
  ],

  "project-ransomware": [
    "tech-python",
    "tech-flask",
    "tech-xgboost",
  ],

  "project-real-estate": [
    "tech-react",
    "tech-javascript",
    "tech-typescript",
  ],

  "project-crop-yield": [
    "tech-python",
    "tech-xgboost",
  ],

  "project-ai-resume": [
    "tech-react",
    "tech-node",
    "tech-python",
    "tech-mongodb",
  ],

  "project-developer-graph": [
    "tech-react",
    "tech-node",
    "tech-typescript",
    "tech-mongodb",
  ],

  "project-task-manager": [
    "tech-react",
    "tech-node",
    "tech-express",
    "tech-mongodb",
  ],

  "project-ecommerce": [
    "tech-react",
    "tech-node",
    "tech-mongodb",
    "tech-aws",
  ],

  "project-chat": [
    "tech-react",
    "tech-node",
    "tech-express",
    "tech-mongodb",
  ],

  "project-monitoring": [
    "tech-react",
    "tech-node",
    "tech-aws",
    "tech-docker",
  ],
};

for (const project of projects) {
  const techIds =
    projectTechnologyMap[
      project.id
    ] ?? [];

  for (const techId of techIds) {
    addRelationship(
      project.id,
      techId,
      "RELATED_TO"
    );
  }
}

/* =========================================================
 * DEVELOPER -> PROJECT
 * ======================================================= */

const developerProjectMap: Record<
  string,
  string[]
> = {
  "dev-alex": [
    "project-techtalk",
    "project-developer-graph",
    "project-task-manager",
    "project-chat",
  ],

  "dev-priya": [
    "project-job-portal",
    "project-real-estate",
    "project-ecommerce",
  ],

  "dev-arjun": [
    "project-devsecops",
    "project-monitoring",
    "project-ecommerce",
  ],

  "dev-meera": [
    "project-ransomware",
    "project-crop-yield",
    "project-ai-resume",
  ],

  "dev-rohan": [
    "project-techtalk",
    "project-job-portal",
    "project-chat",
  ],

  "dev-ananya": [
    "project-real-estate",
    "project-ai-resume",
    "project-developer-graph",
  ],

  "dev-vikram": [
    "project-devsecops",
    "project-monitoring",
    "project-ecommerce",
    "project-task-manager",
  ],

  "dev-neha": [
    "project-crop-yield",
    "project-ransomware",
    "project-ai-resume",
  ],
};

for (const developer of developers) {
  const projectIds =
    developerProjectMap[
      developer.id
    ] ?? [];

  for (const projectId of projectIds) {
    addRelationship(
      developer.id,
      projectId,
      "RELATED_TO"
    );
  }
}

/* =========================================================
 * DEVELOPER -> SKILL
 * ======================================================= */

const developerSkillMap: Record<
  string,
  string[]
> = {
  "dev-alex": [
    "skill-dom",
    "skill-async",
    "skill-component-design",
    "skill-react-hooks",
    "skill-state-management",
    "skill-typescript",
    "skill-node-backend",
    "skill-api-development",
    "skill-mongodb",
    "skill-git",
    "skill-github",
    "skill-testing",
  ],

  "dev-priya": [
    "skill-dom",
    "skill-component-design",
    "skill-react-hooks",
    "skill-responsive-design",
    "skill-typescript",
    "skill-api-development",
    "skill-sql",
    "skill-mongodb",
    "skill-git",
    "skill-testing",
  ],

  "dev-arjun": [
    "skill-node-backend",
    "skill-api-development",
    "skill-rest",
    "skill-aws",
    "skill-cloud-architecture",
    "skill-docker",
    "skill-ci-cd",
    "skill-github",
    "skill-git",
    "skill-security",
  ],

  "dev-meera": [
    "skill-python",
    "skill-machine-learning",
    "skill-data-analysis",
    "skill-api-development",
    "skill-rest",
    "skill-mongodb",
    "skill-testing",
    "skill-git",
  ],

  "dev-rohan": [
    "skill-component-design",
    "skill-react-hooks",
    "skill-state-management",
    "skill-typescript",
    "skill-node-backend",
    "skill-api-development",
    "skill-mongodb",
    "skill-git",
    "skill-testing",
  ],

  "dev-ananya": [
    "skill-react-hooks",
    "skill-component-design",
    "skill-responsive-design",
    "skill-typescript",
    "skill-node-backend",
    "skill-api-development",
    "skill-mongodb",
    "skill-git",
  ],

  "dev-vikram": [
    "skill-system-design",
    "skill-aws",
    "skill-cloud-architecture",
    "skill-docker",
    "skill-ci-cd",
    "skill-github",
    "skill-security",
    "skill-api-development",
    "skill-testing",
  ],

  "dev-neha": [
    "skill-python",
    "skill-machine-learning",
    "skill-data-analysis",
    "skill-api-development",
    "skill-mongodb",
    "skill-testing",
    "skill-git",
    "skill-security",
  ],
};

for (const developer of developers) {
  const skillIds =
    developerSkillMap[
      developer.id
    ] ?? [];

  for (const skillId of skillIds) {
    addRelationship(
      developer.id,
      skillId,
      "RELATED_TO"
    );
  }
}

/* =========================================================
 * CROSS-TECHNOLOGY RELATIONSHIPS
 *
 * These create useful multi-hop graph traversal paths.
 * ======================================================= */

const technologyConnections: Array<
  [string, string]
> = [
  ["tech-react", "tech-react-native"],
  ["tech-react", "tech-typescript"],
  ["tech-react", "tech-javascript"],
  ["tech-react", "tech-node"],
  ["tech-react-native", "tech-typescript"],
  ["tech-react-native", "tech-node"],
  ["tech-typescript", "tech-javascript"],
  ["tech-node", "tech-express"],
  ["tech-node", "tech-mongodb"],
  ["tech-node", "tech-mysql"],
  ["tech-python", "tech-flask"],
  ["tech-python", "tech-xgboost"],
  ["tech-aws", "tech-docker"],
  ["tech-aws", "tech-kubernetes"],
  ["tech-docker", "tech-kubernetes"],
  ["tech-github-actions", "tech-docker"],
  ["tech-couchdb", "tech-pouchdb"],
  ["tech-laravel", "tech-php"],
  ["tech-flask", "tech-xgboost"],
];

for (const [source, target] of technologyConnections) {
  addRelationship(
    source,
    target,
    "RELATED_TO"
  );
}

/* =========================================================
 * SKILL PREREQUISITE RELATIONSHIPS
 * ======================================================= */

const skillPrerequisites: Array<
  [string, string]
> = [
  ["skill-dom", "skill-component-design"],
  ["skill-component-design", "skill-react-hooks"],
  ["skill-react-hooks", "skill-state-management"],
  ["skill-javascript", "skill-async"],
  ["skill-typescript", "skill-debugging"],
  ["skill-api-development", "skill-rest"],
  ["skill-rest", "skill-authentication"],
  ["skill-database-design", "skill-sql"],
  ["skill-database-design", "skill-mongodb"],
  ["skill-docker", "skill-ci-cd"],
  ["skill-aws", "skill-cloud-architecture"],
  ["skill-python", "skill-machine-learning"],
  ["skill-machine-learning", "skill-data-analysis"],
  ["skill-git", "skill-github"],
  ["skill-testing", "skill-debugging"],
  ["skill-system-design", "skill-cloud-architecture"],
];

for (const [source, target] of skillPrerequisites) {
  addRelationship(
    source,
    target,
    "PREREQUISITE_OF"
  );
}

/* =========================================================
 * ROLE -> SKILL DIRECT RELATIONSHIPS
 *
 * These make recommendation queries easier to explain.
 * ======================================================= */

for (const role of roles) {
  const technologiesForRole =
    roleTechnologyMap[role.id] ?? [];

  const skillSet =
    new Set<string>();

  for (const technologyId of technologiesForRole) {
    for (
      const skillId of
        technologySkillMap[
          technologyId
        ] ?? []
    ) {
      skillSet.add(skillId);
    }
  }

  for (const skillId of skillSet) {
    addRelationship(
      role.id,
      skillId,
      "REQUIRES"
    );
  }
}

/* =========================================================
 * COMPANY -> TECHNOLOGY RELATIONSHIPS
 * ======================================================= */

companies.forEach(
  (company, companyIndex) => {
    const start =
      companyIndex % technologies.length;

    for (let offset = 0; offset < 4; offset++) {
      const technology =
        technologies[
          (start + offset) %
            technologies.length
        ];

      addRelationship(
        company.id,
        technology.id,
        "RELATED_TO"
      );
    }
  }
);

/* =========================================================
 * DOMAIN -> ROLE RELATIONSHIPS
 * ======================================================= */

roles.forEach(
  (role, index) => {
    const domain =
      domains[
        index % domains.length
      ];

    addRelationship(
      domain.id,
      role.id,
      "RELATED_TO"
    );
  }
);

/* =========================================================
 * PROJECT -> SKILL RELATIONSHIPS
 * ======================================================= */

projects.forEach(
  (project, projectIndex) => {
    const technologyIds =
      projectTechnologyMap[
        project.id
      ] ?? [];

    const skillIds =
      new Set<string>();

    for (const technologyId of technologyIds) {
      for (
        const skillId of
          technologySkillMap[
            technologyId
          ] ?? []
      ) {
        skillIds.add(skillId);
      }
    }

    /*
     * Limit direct project-skill links so
     * the graph stays useful instead of becoming
     * unnecessarily dense.
     */
    const selectedSkills =
      Array.from(skillIds).slice(
        0,
        5
      );

    for (const skillId of selectedSkills) {
      addRelationship(
        project.id,
        skillId,
        "RELATED_TO"
      );
    }
  }
);

/* =========================================================
 * ADDITIONAL DEVELOPER -> TECHNOLOGY LINKS
 * ======================================================= */

developers.forEach(
  (developer, developerIndex) => {
    const start =
      developerIndex % technologies.length;

    for (let offset = 0; offset < 5; offset++) {
      const technology =
        technologies[
          (start + offset * 2) %
            technologies.length
        ];

      addRelationship(
        developer.id,
        technology.id,
        "RELATED_TO"
      );
    }
  }
);

/* =========================================================
 * FINAL EXPORTED RELATIONSHIPS
 * ======================================================= */

export { relationships };

/* =========================================================
 * DATASET VALIDATION
 * ======================================================= */

const totalNodes =
  domains.length +
  companies.length +
  roles.length +
  technologies.length +
  skills.length +
  projects.length +
  developers.length;

if (
  totalNodes < 80 ||
  relationships.length < 300
) {
  throw new Error(
    `Invalid DevGraph dataset: ${totalNodes} nodes and ${relationships.length} relationships. Required: >=80 nodes and >=300 relationships.`
  );
}

console.log(
  `[DevGraph] Seed dataset loaded: ${totalNodes} nodes, ${relationships.length} relationships`
);