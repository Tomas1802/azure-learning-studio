import type { LabRequirements, ResourceLink } from '../types'

/**
 * Link helpers. Every URL used by the course was checked against Microsoft Learn's catalog API,
 * docs tables of contents, or an HTTP request. Run `npm run check:links` to re-verify them all.
 */
const LEARN = 'https://learn.microsoft.com/en-us/training/modules/'
const DOCS = 'https://learn.microsoft.com/en-us/'
const LABS = 'https://microsoftlearning.github.io/'

/** Microsoft Learn module from the official AI-103T00 course. */
export const learn = (slug: string, title: string): ResourceLink => ({ url: `${LEARN}${slug}/`, title, category: 'microsoft-learn' })

/** Official lab hosted from a MicrosoftLearning GitHub repository. */
export const lab = (repo: string, path: string, title: string): ResourceLink => ({
  url: `${LABS}${repo}/Instructions/${path}.html`,
  title,
  category: 'official-labs',
})

/** Microsoft documentation page (path after learn.microsoft.com/en-us/). */
export const doc = (path: string, title: string): ResourceLink => ({ url: `${DOCS}${path}`, title, category: 'documentation' })

export const PRACTICE_ASSESSMENT: ResourceLink = { url: 'https://aka.ms/AI103-PA', title: 'Microsoft Practice Assessment for AI-103 (free)', category: 'practice-exams' }
export const EXAM_SANDBOX: ResourceLink = { url: 'https://aka.ms/examdemo', title: 'Microsoft Exam Sandbox (exam interface demo)', category: 'practice-exams' }
export const STUDY_GUIDE: ResourceLink = { url: 'https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/ai-103', title: 'Official AI-103 study guide', category: 'documentation' }
export const EXAM_PREP_VIDEO: ResourceLink = { url: 'https://aka.ms/AI103-ExamPrep', title: 'AI-103 Exam Prep video (Microsoft)', category: 'video' }
export const CERT_PAGE: ResourceLink = { url: 'https://learn.microsoft.com/en-us/credentials/certifications/azure-ai-apps-and-agents-developer-associate/', title: 'AI-103 certification page', category: 'documentation' }
export const AI_SHOW: ResourceLink = { url: 'https://learn.microsoft.com/en-us/shows/ai-show/', title: 'The AI Show (Microsoft Learn)', category: 'video' }
export const FOUNDRY_SAMPLES: ResourceLink = { url: 'https://github.com/microsoft-foundry/foundry-samples', title: 'Foundry samples on GitHub', category: 'supplementary' }

const PERMS = 'An Azure subscription you are allowed to use for learning (a personal or free account, not company infrastructure), Contributor on a resource group, and the Azure AI User role on the Foundry project.'
const CLEANUP = 'Delete the lab resource group (az group delete -n <rg> --yes --no-wait) and confirm in the portal that no model deployments or indexes remain.'
const LOCAL = 'Prototype prompts and SDK code against GitHub Models or Foundry Local, then switch the endpoint to your Foundry project for the exam-specific steps.'

/** Builds lab requirements from the common Foundry baseline plus lab-specific overrides. */
export function foundryLab(extraResources: string[], over: Partial<LabRequirements> = {}): LabRequirements {
  return {
    azureResources: ['Microsoft Foundry resource and project', ...extraResources],
    permissions: PERMS,
    charges: 'low',
    chargeNote: 'Pay-as-you-go model usage; a lab session typically costs a few cents to a few dollars.',
    freeAlternative: LOCAL,
    cleanup: CLEANUP,
    ...over,
  }
}

export const NO_LAB = null
