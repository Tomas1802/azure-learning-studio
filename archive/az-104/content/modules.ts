/** Maps workbook "Área" values to the nine course modules (English). */
export const MODULES = [
  { area: 'Identidades', id: 'identity', title: 'Identity and Access Management', description: 'Microsoft Entra ID tenants, users, groups, and Azure role-based access control.' },
  { area: 'Gobernanza', id: 'governance', title: 'Governance and Cost Management', description: 'RBAC in practice, Azure Policy, tags, resource locks, and budgets.' },
  { area: 'Cómputo e IaC', id: 'compute', title: 'Compute and Infrastructure as Code', description: 'Cloud Shell, Azure CLI, ARM and Bicep templates, and virtual machines.' },
  { area: 'Apps y contenedores', id: 'apps', title: 'App Services and Containers', description: 'App Service plans, Web Apps, deployment slots, Container Instances, and Container Apps.' },
  { area: 'Almacenamiento', id: 'storage', title: 'Azure Storage', description: 'Storage accounts, redundancy, Blob tiers and lifecycle, security, and Azure Files.' },
  { area: 'Redes básicas', id: 'networking', title: 'Virtual Networking Fundamentals', description: 'VNets, CIDR planning, NSGs and ASGs, peering, and routing.' },
  { area: 'Redes avanzadas', id: 'advanced-networking', title: 'Advanced Networking', description: 'Private endpoints, Azure DNS, load balancing, and Network Watcher.' },
  { area: 'Monitoreo y backup', id: 'monitoring', title: 'Monitoring, Backup and Recovery', description: 'Azure Monitor, KQL, alerts, Azure Backup, and VM recovery.' },
  { area: 'Preparación de examen', id: 'exam', title: 'Exam Preparation', description: 'Practice assessments, targeted review, timed simulations, and the exam sandbox.' },
] as const

/** Workbook "Estado" values → app statuses. */
export const STATUS_MAP = {
  Pendiente: 'not-started',
  'En curso': 'in-progress',
  Completado: 'completed',
  Reforzar: 'needs-review',
} as const

/** Workbook "Costo o requisito" values → English. */
export const REQUIREMENTS: Record<string, string> = {
  Gratis: 'Free',
  'P1/P2 para opciones avanzadas': 'Entra ID P1/P2 needed for advanced options',
  'Permisos/tenant necesarios': 'Tenant access and permissions required',
  'Asignación exige permisos': 'Role assignment requires permissions',
  'Permisos elevados posibles': 'Elevated permissions may be required',
  'Suscripción necesaria': 'Azure subscription required',
  'Acceso billing opcional': 'Billing access optional',
  'Video anterior a 2026': 'Video recorded before 2026',
  'Cloud Shell puede usar storage': 'Cloud Shell may use a storage account',
  'Gratis sin despliegue': 'Free if you do not deploy',
  'Cargos posibles': 'Charges possible',
  'Gratis teoría': 'Theory is free',
  'VM genera cargos': 'Virtual machines incur charges',
  'App Service puede cobrar': 'App Service may incur charges',
  'Servicios con cargos': 'Services incur charges',
  'Sin secretos reales': 'Do not use real secrets',
  'Pequeños cargos posibles': 'Small charges possible',
  'Cargos según recursos': 'Charges depend on deployed resources',
  'VPN Gateway costoso': 'VPN Gateway is expensive',
  'Endpoint con cargos': 'Private endpoints incur charges',
  'DNS puede cobrar': 'Azure DNS may incur charges',
  'App Gateway costoso': 'Application Gateway is expensive',
  'Algunas funciones cobran': 'Some features incur charges',
  'Ingesta puede cobrar': 'Log ingestion may incur charges',
  'Alertas pueden cobrar': 'Alerts may incur charges',
  'Backup real cobra': 'Real backups incur charges',
  'Puede ser costoso': 'Can be expensive',
  'Pago opcional': 'Optional paid content',
  'Examen real de pago': 'The real exam is paid',
}

/** Recursos sheet "Tipo"/"Uso" values → English. */
export const RESOURCE_TYPES: Record<string, string> = {
  Oficial: 'Official',
  'Learning Paths': 'Learning Paths',
  Laboratorios: 'Labs',
  Video: 'Video',
  Simulacros: 'Practice exams',
  Examen: 'Exam',
}

export const RESOURCE_NAMES: Record<string, string> = {
  'Guía AZ-104': 'AZ-104 Study Guide',
  'Página certificación / Practice Assessment': 'Certification page / Practice Assessment',
  'Identidades y gobernanza': 'Learning path: Identities and governance',
  'Cómputo y aplicaciones': 'Learning path: Compute and applications',
  Storage: 'Learning path: Storage',
  'Redes virtuales': 'Learning path: Virtual networks',
  'Monitor y backup': 'Learning path: Monitor and back up',
  'Índice laboratorios Microsoft': 'Microsoft lab index',
  'John Savill AZ-104 Cram v2': 'John Savill AZ-104 Cram v2',
  'Tutorials Dojo': 'Tutorials Dojo practice exams',
  'Muestra Tutorials Dojo': 'Tutorials Dojo free sampler',
  'Microsoft Exam Sandbox': 'Microsoft Exam Sandbox',
}

export const RESOURCE_USAGE: Record<string, string> = {
  'Temario vigente': 'Current skills outline',
  'Diagnóstico y simulacro': 'Diagnostic and practice exam',
  'Semanas 1–2': 'Weeks 1–2',
  'Semanas 3–4': 'Weeks 3–4',
  'Semana 5': 'Week 5',
  'Semanas 6–7': 'Weeks 6–7',
  'Semana 8': 'Week 8',
  'Laboratorios oficiales': 'Official labs',
  'Repaso conceptual': 'Concept review',
  'Opcional pago': 'Optional, paid',
  'Opcional gratis': 'Optional, free',
  'Familiarización con examen': 'Get familiar with the exam interface',
}
