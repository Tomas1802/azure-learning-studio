import type { CertificationMeta, Milestone, ModuleDefinition, Project } from '../types'

/**
 * Source: official AI-103 study guide, "Skills measured as of April 16, 2026"
 * https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/ai-103
 * Domain and skill-group titles are verbatim. Re-check this page before each exam attempt.
 */
export const META: CertificationMeta = {
  code: 'AI-103',
  examTitle: 'Developing AI Apps and Agents on Azure',
  certification: 'Microsoft Certified: Azure AI Apps and Agents Developer Associate',
  tagline: 'AI Apps & Agents',
  description:
    'Plan, build, secure, and operate generative AI apps and agents on Microsoft Foundry, plus computer vision, text analysis, speech, and information extraction solutions, using Python.',
  skillsAsOf: '2026-04-16',
  passingScore: 700,
  durationMinutes: 120,
  links: {
    certification: 'https://learn.microsoft.com/en-us/credentials/certifications/azure-ai-apps-and-agents-developer-associate/',
    studyGuide: 'https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/ai-103',
    practiceAssessment: 'https://aka.ms/AI103-PA',
    sandbox: 'https://aka.ms/examdemo',
    course: 'https://learn.microsoft.com/en-us/training/courses/ai-103t00',
    examPrepVideo: 'https://aka.ms/AI103-ExamPrep',
  },
  domains: [
    {
      id: 'plan',
      title: 'Plan and manage an Azure AI solution',
      weight: '25–30%',
      skills: [
        { id: 'plan.services', title: 'Choose the appropriate Foundry services for generative AI and agents' },
        { id: 'plan.setup', title: 'Set up AI solutions in Foundry' },
        { id: 'plan.monitor', title: 'Manage, monitor, and secure AI systems' },
        { id: 'plan.rai', title: 'Implement responsible AI across generative AI and agentic systems' },
      ],
    },
    {
      id: 'genai',
      title: 'Implement generative AI and agentic solutions',
      weight: '30–35%',
      skills: [
        { id: 'genai.apps', title: 'Build generative applications by using Foundry' },
        { id: 'genai.agents', title: 'Build agents by using Foundry' },
        { id: 'genai.optimize', title: 'Optimize and operationalize generative AI systems' },
      ],
    },
    {
      id: 'vision',
      title: 'Implement computer vision solutions',
      weight: '10–15%',
      skills: [
        { id: 'vision.generate', title: 'Design and implement image- and video-generation solutions' },
        { id: 'vision.understand', title: 'Design and implement multimodal understanding workflows' },
        { id: 'vision.rai', title: 'Implement responsible AI for multimodal content' },
      ],
    },
    {
      id: 'text',
      title: 'Implement text analysis solutions',
      weight: '10–15%',
      skills: [
        { id: 'text.language', title: 'Apply language model text analysis' },
        { id: 'text.speech', title: 'Implement speech solutions' },
      ],
    },
    {
      id: 'extract',
      title: 'Implement information extraction solutions',
      weight: '10–15%',
      skills: [
        { id: 'extract.retrieval', title: 'Build retrieval and grounding pipelines' },
        { id: 'extract.documents', title: 'Extract content from documents' },
      ],
    },
  ],
}

/** One fictional company threads through every project so artifacts build on each other. All data is synthetic. */
export const PROJECTS: Project[] = [
  {
    id: 'p1',
    number: 1,
    title: 'Azure AI Application',
    summary:
      'Trailhead Assistant: a product-support chat app for a fictional outdoor-gear retailer, built on a Foundry project with model selection, keyless auth, quotas, cost controls, and CI/CD.',
  },
  {
    id: 'p2',
    number: 2,
    title: 'Enterprise RAG System',
    summary:
      'Grounded Q&A over synthetic product manuals and policies with Azure AI Search: ingestion, chunking, embeddings, hybrid + semantic retrieval, citations, and RAG evaluation.',
  },
  {
    id: 'p3',
    number: 3,
    title: 'AI Agent with Tools',
    summary:
      'A support agent that looks up orders (mock API), searches the knowledge base, keeps conversation context, and runs a returns workflow with human approval, then grows into a multi-agent solution.',
  },
  {
    id: 'p4',
    number: 4,
    title: 'Multimodal and Document Intelligence',
    summary:
      'Damaged-item claims: analyze customer photos, generate product imagery, extract receipt and warranty fields, analyze sentiment, and serve customers by voice in several languages.',
  },
  {
    id: 'p5',
    number: 5,
    title: 'Production-Ready AI Solution',
    summary:
      'Harden the agent and claims workflow with tracing, evaluation datasets, guardrails, keyless auth, private networking, latency tuning, and a cost analysis.',
  },
]

export const MODULES: ModuleDefinition[] = [
  { id: 'foundations', title: 'Foundry Foundations and Solution Planning', description: 'Diagnostic, Foundry architecture, model selection, deployment types, quotas, and keyless security.', domains: ['plan'] },
  { id: 'genai-app', title: 'Project 1: Generative AI App with Foundry', description: 'Foundry SDK, prompting and parameters, tool-augmented flows, optimization, and CI/CD.', domains: ['genai', 'plan'] },
  { id: 'responsible-ai', title: 'Responsible AI, Evaluation and Observability', description: 'Guardrails, Prompt Shields, evaluators, red teaming, tracing, and auditing.', domains: ['plan', 'genai'] },
  { id: 'rag', title: 'Project 2: Enterprise RAG with Azure AI Search', description: 'Indexing choices, enrichment and chunking, hybrid and semantic search, grounded answers, and RAG evaluation.', domains: ['extract', 'genai'] },
  { id: 'agents', title: 'Project 3: Agents with Tools', description: 'Foundry Agent Service, custom tools, MCP, knowledge and memory, and human approval.', domains: ['genai', 'plan'] },
  { id: 'orchestration', title: 'Workflows and Multi-Agent Orchestration', description: 'Foundry workflows, Microsoft Agent Framework, orchestration patterns, and A2A.', domains: ['genai'] },
  { id: 'vision', title: 'Computer Vision Solutions', description: 'Multimodal understanding, image and video generation, Content Understanding, and visual safety.', domains: ['vision'] },
  { id: 'language', title: 'Text Analysis, Translation and Speech', description: 'Azure Language and LLM text analysis, translation, speech, and voice agents.', domains: ['text'] },
  { id: 'extraction', title: 'Document and Content Extraction', description: 'Document Intelligence, Content Understanding analyzers, and extraction for RAG and agents.', domains: ['extract'] },
  { id: 'production', title: 'Project 5: Production Readiness and Exam Prep', description: 'Production hardening, Practice Assessment, targeted review, and the exam sandbox.', domains: ['plan', 'genai'] },
]

/**
 * Source: https://learn.microsoft.com/en-us/credentials/certifications/multi-agent-ai-solutions-expert/
 * and the AI-500 study guide. Shown as a future milestone; never counted in AI-103 progress.
 */
export const NEXT_MILESTONE: Milestone = {
  code: 'AI-500',
  certification: 'Microsoft Certified: Multi-Agent AI Solutions Expert',
  examTitle: 'Designing and Implementing Multi-Agent AI Solutions',
  level: 'Expert',
  url: 'https://learn.microsoft.com/en-us/credentials/certifications/multi-agent-ai-solutions-expert/',
  studyGuideUrl: 'https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/ai-500',
  prerequisite: 'Microsoft Certified: Azure AI Apps and Agents Developer Associate (AI-103)',
  domains: [
    { title: 'Architect multi-agent solutions', weight: '15–20%' },
    { title: 'Develop multi-agent solutions in Azure', weight: '30–35%' },
    { title: 'Evaluate, optimize, and monitor multi-agent solutions', weight: '20–25%' },
    { title: 'Secure, govern, and deploy multi-agent solutions', weight: '20–25%' },
  ],
  summary:
    'The expert-level follow-up: designing, building, and operating production multi-agent systems with Microsoft Foundry, Microsoft Agent Framework, MCP, and A2A. AI-103 is the required prerequisite.',
  bridgeTopics: [
    'Multi-agent orchestration patterns (Days 28–29)',
    'Microsoft Agent Framework in Python and .NET (Day 27)',
    'MCP tools and A2A agent discovery (Days 23, 29)',
    'Agent evaluation, tracing, and red teaming (Days 12–14, 25)',
    'Secure, governed deployment (Days 5, 43)',
  ],
}
