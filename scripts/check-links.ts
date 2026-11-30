/**
 * Verifies that every URL in the active course responds successfully.
 * Usage: npm run check:links
 */
import { course } from '../src/data/course'

const urls = [...new Set([...course.resources.map((r) => r.url), course.next.url, course.next.studyGuideUrl])]
const CONCURRENCY = 6

async function check(url: string): Promise<{ url: string; status: number | string }> {
  try {
    const res = await fetch(url, { redirect: 'follow', headers: { 'user-agent': 'azure-learning-studio-link-check' } })
    return { url, status: res.status }
  } catch (e) {
    return { url, status: e instanceof Error ? e.message : String(e) }
  }
}

const results: { url: string; status: number | string }[] = []
for (let i = 0; i < urls.length; i += CONCURRENCY) {
  results.push(...(await Promise.all(urls.slice(i, i + CONCURRENCY).map(check))))
}

const broken = results.filter((r) => r.status !== 200)
for (const r of broken) process.stderr.write(`BROKEN ${r.status} ${r.url}\n`)
process.stdout.write(`Checked ${results.length} links: ${results.length - broken.length} OK, ${broken.length} broken.\n`)
process.exit(broken.length ? 1 : 0)
