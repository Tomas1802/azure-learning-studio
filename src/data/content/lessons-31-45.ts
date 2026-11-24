import type { LessonContent } from './types'

/** Days 31–45: Advanced networking, Monitoring & backup, Exam preparation. */
export const LESSONS_31_45: LessonContent[] = [
  {
    day: 31,
    title: 'Private Endpoints',
    objective: 'Design private access to Storage using a private endpoint.',
    requirement: 'Private endpoints incur charges',
    kind: 'theory',
    services: ['Private Link', 'Private endpoints', 'Private DNS zones', 'Service endpoints'],
    guide:
      'A private endpoint gives a PaaS resource a private IP in your VNet. The tricky part is DNS: clients must resolve the service name to the private IP, typically via a private DNS zone such as privatelink.blob.core.windows.net. Contrast this with service endpoints.',
    checklist: [
      'Complete the private access module',
      'Draw the DNS resolution path for a blob accessed via private endpoint',
      'Write a comparison of service endpoints vs. private endpoints',
    ],
    checks: [
      {
        question: 'What does a private endpoint provide?',
        options: [
          'A public IP restricted by firewall',
          'A network interface with a private IP from your VNet for the service',
          'A VPN tunnel to the service',
          'A route table entry to the internet',
        ],
        answer: 1,
        explanation: 'A private endpoint is a NIC in your subnet with a private IP that maps to a specific PaaS resource via Private Link.',
      },
      {
        question: 'Which private DNS zone is used for Blob Storage private endpoints?',
        options: ['privatelink.blob.core.windows.net', 'blob.private.azure.com', 'privatelink.storage.azure.net', 'internal.blob.core.windows.net'],
        answer: 0,
        explanation: 'Blob private endpoints use the privatelink.blob.core.windows.net zone so the public name resolves to the private IP.',
      },
    ],
  },
  {
    day: 32,
    title: 'Azure DNS',
    objective: 'Configure or simulate DNS records and verify their resolution.',
    requirement: 'Azure DNS may incur charges',
    kind: 'theory',
    services: ['Azure DNS', 'Private DNS zones', 'DNS records'],
    guide:
      'Learn public DNS zones (hosting your domain, delegating via NS records) and private DNS zones (name resolution inside VNets, with optional auto-registration). Know the common record types: A, AAAA, CNAME, MX, TXT, and alias records.',
    checklist: [
      'Complete the Azure DNS module',
      'Note the steps to delegate a domain to Azure DNS',
      'Create (or simulate) A and CNAME records and test with nslookup',
    ],
    checks: [
      {
        question: 'Why can\'t a CNAME record be created at the zone apex (for example, contoso.com)?',
        options: [
          'Azure DNS does not support CNAME records',
          'DNS standards don\'t allow a CNAME to coexist with the apex SOA/NS records',
          'CNAME records only work in private zones',
          'The apex must point to a load balancer',
        ],
        answer: 1,
        explanation: 'A CNAME cannot coexist with other records at the same name, and the apex always has SOA and NS records. Azure alias records solve the apex scenario.',
      },
      {
        question: 'What enables VMs to automatically register their hostnames in a private DNS zone?',
        options: ['A public NS delegation', 'A virtual network link with auto-registration enabled', 'A CNAME at the apex', 'A DHCP option set'],
        answer: 1,
        explanation: 'Linking the VNet to the private zone with auto-registration enabled creates A records for VMs in that VNet.',
      },
    ],
  },
  {
    day: 33,
    title: 'Load Balancer vs. Application Gateway',
    objective: 'Compare Load Balancer and Application Gateway for different scenarios.',
    requirement: 'Free',
    kind: 'theory',
    services: ['Azure Load Balancer', 'Application Gateway', 'Web Application Firewall'],
    guide:
      'Load Balancer works at layer 4 (TCP/UDP) and distributes flows using health probes. Application Gateway works at layer 7 (HTTP/HTTPS) and adds URL path-based routing, host-based routing, TLS termination, and an optional Web Application Firewall.',
    checklist: [
      'Complete the Load Balancer module',
      'Complete the Application Gateway module (supporting link)',
      'Build a decision table: when to use each',
    ],
    checks: [
      {
        question: 'Requests to /images/* must go to one backend pool and /api/* to another. Which service do you use?',
        options: ['Azure Load Balancer', 'Application Gateway', 'NAT Gateway', 'VPN Gateway'],
        answer: 1,
        explanation: 'URL path-based routing is a layer 7 feature provided by Application Gateway.',
      },
      {
        question: 'At which OSI layer does Azure Load Balancer operate?',
        options: ['Layer 2', 'Layer 3', 'Layer 4', 'Layer 7'],
        answer: 2,
        explanation: 'Azure Load Balancer is a layer 4 (transport) load balancer for TCP and UDP.',
      },
    ],
  },
  {
    day: 34,
    title: 'Lab 06: Traffic Management',
    objective: 'Practice traffic load balancing and check the health of backend targets.',
    requirement: 'Application Gateway is expensive',
    kind: 'lab',
    services: ['Azure Load Balancer', 'Application Gateway', 'Health probes'],
    guide:
      'Follow the lab and focus on health probes: stop one backend and watch traffic shift. Application Gateway accrues charges while it exists, so complete this lab in one sitting and delete it immediately.',
    checklist: [
      'Deploy the backend VMs and load balancer from the lab',
      'Configure a health probe and a load-balancing rule',
      'Stop one backend and confirm traffic moves',
      'Delete the resource group when finished',
    ],
    checks: [
      {
        question: 'What determines whether a backend instance receives new traffic from Azure Load Balancer?',
        options: ['The NSG priority', 'The health probe status', 'The VM size', 'The DNS TTL'],
        answer: 1,
        explanation: 'Instances that fail the health probe stop receiving new connections until they become healthy again.',
      },
      {
        question: 'How does a Standard Load Balancer treat inbound traffic by default?',
        options: [
          'Open to all inbound traffic',
          'Closed unless allowed by an NSG',
          'Only HTTPS is allowed',
          'Only traffic from the same region is allowed',
        ],
        answer: 1,
        explanation: 'Standard Load Balancer is secure by default: inbound flows are blocked unless an NSG permits them.',
      },
    ],
  },
  {
    day: 35,
    title: 'Network Watcher',
    objective: 'Diagnose a network problem with Network Watcher.',
    requirement: 'Some features incur charges',
    kind: 'theory',
    services: ['Network Watcher', 'IP flow verify', 'Next hop', 'Connection troubleshoot', 'Packet capture'],
    guide:
      'Learn which Network Watcher tool answers which question: IP flow verify (is this packet allowed, and by which NSG rule?), Next hop (where does this packet go?), Connection troubleshoot (can A reach B?), and packet capture (what is on the wire?).',
    checklist: [
      'Complete the Network Watcher module',
      'Map each tool to the question it answers in your notes',
      'Preview the monitoring lab (supporting link)',
    ],
    checks: [
      {
        question: 'A VM cannot receive traffic on port 443. Which tool tells you whether an NSG rule is blocking it, and which rule?',
        options: ['Next hop', 'IP flow verify', 'Topology', 'Packet capture'],
        answer: 1,
        explanation: 'IP flow verify tests a 5-tuple against effective NSG rules and returns allow/deny plus the matching rule.',
      },
      {
        question: 'Traffic is unexpectedly going through a firewall. Which tool shows the next hop type and route for a packet?',
        options: ['Next hop', 'Connection monitor', 'NSG flow logs', 'IP flow verify'],
        answer: 0,
        explanation: 'Next hop reports the next hop type and the route table entry used, which helps diagnose UDR issues.',
      },
    ],
  },
  {
    day: 36,
    title: 'Azure Monitor and KQL',
    objective: 'Query logs with KQL and define metrics and alerts.',
    requirement: 'Log ingestion may incur charges',
    kind: 'theory',
    services: ['Azure Monitor', 'Log Analytics', 'KQL', 'Metrics'],
    guide:
      'Distinguish metrics (numeric time series, near real time) from logs (records in a Log Analytics workspace queried with KQL). Practice the core KQL pattern: Table | where ... | summarize ... by ... | order by ...',
    checklist: [
      'Complete the VM monitoring module',
      'Read the log query overview (supporting link)',
      'Write three KQL queries in your notes using where, summarize, and project',
    ],
    checks: [
      {
        question: 'Which KQL operator filters rows based on a condition?',
        options: ['project', 'where', 'extend', 'summarize'],
        answer: 1,
        explanation: 'where filters rows. project selects columns, extend adds computed columns, and summarize aggregates.',
      },
      {
        question: 'Where are Azure Monitor Logs stored and queried?',
        options: ['In a storage account blob container', 'In a Log Analytics workspace', 'In the Activity log only', 'In Azure Advisor'],
        answer: 1,
        explanation: 'Azure Monitor Logs are collected into a Log Analytics workspace and queried with KQL.',
      },
    ],
  },
  {
    day: 37,
    title: 'Lab 11: Monitoring',
    objective: 'Configure an alert and verify how it fires.',
    requirement: 'Alerts may incur charges',
    kind: 'lab',
    services: ['Azure Monitor alerts', 'Action groups', 'Alert processing rules'],
    guide:
      'Create an alert rule with an action group and trigger it on purpose. Note the alert types (metric, log search, activity log) and how alert processing rules can suppress notifications during maintenance.',
    checklist: [
      'Create an action group with your email',
      'Create an alert rule and trigger it',
      'Review the fired alert and its state',
      'Delete the test resources when finished',
    ],
    checks: [
      {
        question: 'What does an action group define?',
        options: [
          'The condition that triggers an alert',
          'Who is notified and which actions run when an alert fires',
          'The Log Analytics retention period',
          'The resources being monitored',
        ],
        answer: 1,
        explanation: 'Action groups are reusable collections of notifications (email, SMS) and actions (webhook, Logic App, Function) triggered by alerts.',
      },
      {
        question: 'You must suppress alert notifications during a planned maintenance window. What do you use?',
        options: ['Delete the alert rules', 'An alert processing rule', 'A resource lock', 'A budget'],
        answer: 1,
        explanation: 'Alert processing rules can suppress action groups for a defined scope and schedule without changing the alert rules.',
      },
    ],
  },
  {
    day: 38,
    title: 'Azure Backup',
    objective: 'Design a backup policy with recovery and retention.',
    requirement: 'Theory is free',
    kind: 'theory',
    services: ['Azure Backup', 'Recovery Services vault', 'Backup policies', 'Soft delete'],
    guide:
      'Learn what a backup policy controls (schedule and retention), what a Recovery Services vault protects, and how soft delete guards against accidental or malicious deletion. Define RPO and RTO in your own words.',
    checklist: [
      'Complete the Azure Backup module',
      'Define RPO and RTO in your notes',
      'Design a daily backup policy with weekly and monthly retention',
      'Preview Lab 10 (supporting link)',
    ],
    checks: [
      {
        question: 'Which vault type is used to back up Azure VMs with Azure Backup?',
        options: ['Key Vault', 'Recovery Services vault', 'Storage account', 'Log Analytics workspace'],
        answer: 1,
        explanation: 'Azure VM backups are stored in a Recovery Services vault. (Backup vaults are used for some newer workloads such as disks and blobs.)',
      },
      {
        question: 'By default, how long is deleted backup data retained when soft delete is enabled?',
        options: ['7 days', '14 days', '30 days', '90 days'],
        answer: 1,
        explanation: 'Soft delete retains deleted backup data for 14 additional days by default, allowing recovery.',
      },
    ],
  },
  {
    day: 39,
    title: 'VM Recovery',
    objective: 'Explain how to restore a VM from a backup.',
    requirement: 'Real backups incur charges',
    kind: 'theory',
    services: ['Azure Backup', 'File recovery', 'Azure Site Recovery'],
    guide:
      'Learn the restore options for an Azure VM backup: create a new VM, restore disks, replace the existing disks, and file-level recovery. Contrast Azure Backup (point-in-time recovery) with Azure Site Recovery (replication for disaster recovery).',
    checklist: [
      'Complete the VM protection module',
      'List the VM restore options and when to use each',
      'Write the difference between Azure Backup and Site Recovery',
    ],
    checks: [
      {
        question: 'A user deleted one file on a VM yesterday. What is the least disruptive way to get it back?',
        options: ['Restore the whole VM', 'Replace the existing disks', 'Use file recovery from a recovery point', 'Fail over with Site Recovery'],
        answer: 2,
        explanation: 'File recovery mounts a recovery point so you can copy individual files without restoring the entire VM.',
      },
      {
        question: 'Which service replicates VMs to another region so you can fail over during a regional outage?',
        options: ['Azure Backup', 'Azure Site Recovery', 'Azure Files', 'Availability sets'],
        answer: 1,
        explanation: 'Azure Site Recovery provides continuous replication and orchestrated failover for disaster recovery.',
      },
    ],
  },
  {
    day: 40,
    title: 'Lab 10: Data Protection',
    objective: 'Practice backup and restore, or document a simulated run.',
    requirement: 'Can be expensive',
    kind: 'lab',
    services: ['Azure Backup', 'Recovery Services vault', 'Azure Site Recovery'],
    guide:
      'If cost is a concern, document each step as a simulation instead of deploying. If you deploy, note that deleting a protected vault requires stopping protection and dealing with soft-deleted items first.',
    checklist: [
      'Create a Recovery Services vault in the same region as the VM',
      'Configure a backup policy and run an on-demand backup',
      'Perform (or document) a restore',
      'Stop protection, delete backup data, and remove the resources',
    ],
    checks: [
      {
        question: 'When backing up Azure VMs, where must the Recovery Services vault be located?',
        options: ['In any region', 'In the same region as the VMs', 'In the paired region only', 'In the same resource group as the VMs'],
        answer: 1,
        explanation: 'The vault must be in the same region as the VMs it protects (it does not need to be in the same resource group).',
      },
    ],
  },
  {
    day: 41,
    title: 'Practice Assessment',
    objective: 'Take another official assessment and record your mistakes.',
    requirement: 'Free',
    kind: 'assessment',
    services: ['Practice Assessment'],
    guide:
      'Take the Microsoft Practice Assessment again under realistic conditions. Compare your score with Day 1, and turn every incorrect answer into a Mistake Journal entry with the correct explanation and a reference link.',
    checklist: [
      'Take the Practice Assessment in one sitting',
      'Record your score under Progress → Practice scores',
      'Log every missed question in the Mistake Journal',
      'Compare against your Day 1 result',
    ],
  },
  {
    day: 42,
    title: 'Adaptive Review',
    objective: 'Review your two weakest topics and practice them again.',
    requirement: 'Free',
    kind: 'review',
    services: ['Study guide', 'Cram video'],
    guide:
      'Open the Mistake Journal, sort by priority, and pick your two weakest topics. Re-watch the matching sections of the cram video, revisit the original lessons, and redo their knowledge checks.',
    checklist: [
      'Pick your two weakest topics from the Mistake Journal',
      'Re-watch the matching cram video sections',
      'Revisit the original lessons and redo their knowledge checks',
      'Mark resolved mistakes as Resolved',
    ],
  },
  {
    day: 43,
    title: 'Tutorials Dojo Review',
    objective: 'Answer questions by topic and understand every incorrect answer.',
    requirement: 'Optional paid content',
    kind: 'assessment',
    services: ['Practice exams'],
    guide:
      'Use topic-based mode. The value is in the explanations: for each incorrect answer, write why your choice was wrong and why the correct one is right. The free sampler is an option if you skip the paid set.',
    checklist: [
      'Complete one or more topic-based sets',
      'Read every explanation, including for correct answers',
      'Log mistakes in the Mistake Journal',
      'Record your scores under Progress → Practice scores',
    ],
  },
  {
    day: 44,
    title: 'Timed Practice Exam',
    objective: 'Take a timed practice exam and analyze your result.',
    requirement: 'Optional paid content',
    kind: 'assessment',
    services: ['Practice exams'],
    guide:
      'Simulate exam conditions: no notes, no breaks, timer on. Afterwards, analyze by domain and decide whether any topic needs one more review session before you book the exam.',
    checklist: [
      'Take a full timed simulation',
      'Record the score under Progress → Practice scores',
      'Analyze results by domain',
      'Log remaining weak spots in the Mistake Journal',
    ],
  },
  {
    day: 45,
    title: 'Exam Sandbox',
    objective: 'Try out the exam interface and decide whether you are ready.',
    requirement: 'The real exam is paid',
    kind: 'assessment',
    services: ['Exam sandbox'],
    guide:
      'Explore the exam sandbox to get comfortable with question types and navigation. Review your progress analytics and open mistakes, then make a deliberate go/no-go decision about booking the exam.',
    checklist: [
      'Explore the exam sandbox experience',
      'Review your Progress page and practice score trend',
      'Confirm no high-priority mistakes remain open',
      'Decide whether to book the exam',
    ],
  },
]
