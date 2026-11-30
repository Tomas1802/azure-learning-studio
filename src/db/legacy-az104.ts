/** AZ-104 lesson titles by legacy ID ("day-01"…), so archived notes and progress remain readable. */
const TITLES = [
  'AZ-104 Diagnostic Assessment', 'Microsoft Entra ID', 'Users and Groups', 'Lab 01: Identities', 'RBAC and Scopes',
  'Lab 02a: RBAC', 'Policy, Tags, and Locks', 'Lab 02b: Policies', 'Cost Management', 'Governance Review',
  'Cloud Shell and CLI', 'ARM and Bicep', 'Lab 03: ARM Templates', 'VMs and Availability', 'Lab 08: Virtual Machines',
  'App Service Plans', 'App Service', 'Lab 09a: Web Apps', 'Azure Container Instances', 'Labs 09b and 09c',
  'Storage Accounts', 'Blob Storage and Lifecycle', 'Storage Security', 'Azure Files', 'Lab 07: Storage',
  'VNets and CIDR', 'Lab 04: Networking', 'NSGs and ASGs', 'Peering and Routing', 'Lab 05: Connectivity',
  'Private Endpoints', 'Azure DNS', 'Load Balancer vs. Application Gateway', 'Lab 06: Traffic Management', 'Network Watcher',
  'Azure Monitor and KQL', 'Lab 11: Monitoring', 'Azure Backup', 'VM Recovery', 'Lab 10: Data Protection',
  'Practice Assessment', 'Adaptive Review', 'Tutorials Dojo Review', 'Timed Practice Exam', 'Exam Sandbox',
]

export function legacyLessonTitle(lessonId: string): string {
  const day = Number(lessonId.replace('day-', ''))
  const title = TITLES[day - 1]
  return title ? `Day ${day}: ${title}` : lessonId
}
