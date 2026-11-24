import type { LessonContent } from './types'

/** Days 16–30: Apps & containers, Storage, Networking fundamentals. */
export const LESSONS_16_30: LessonContent[] = [
  {
    day: 16,
    title: 'App Service Plans',
    objective: 'Compare App Service plans and scaling options.',
    requirement: 'Theory is free',
    kind: 'theory',
    services: ['App Service plans', 'Autoscale'],
    guide:
      'An App Service plan defines the compute your apps run on: region, OS, instance size, instance count, and pricing tier. Learn which features unlock at each tier and the difference between scaling up (bigger instances) and scaling out (more instances).',
    checklist: [
      'Complete the App Service plans module',
      'Make a table of tiers (Free/Shared, Basic, Standard, Premium, Isolated) and key features',
      'Write the difference between scale up and scale out',
    ],
    checks: [
      {
        question: 'What is the minimum App Service plan tier that supports deployment slots?',
        options: ['Free', 'Basic', 'Standard', 'Isolated'],
        answer: 2,
        explanation: 'Deployment slots are available from the Standard tier upward (Standard, Premium, Isolated).',
      },
      {
        question: 'You change a plan from S1 to P1v3. What kind of scaling is this?',
        options: ['Scale out', 'Scale up', 'Autoscale', 'Scale in'],
        answer: 1,
        explanation: 'Changing the pricing tier/instance size is scaling up. Scaling out changes the number of instances.',
      },
    ],
  },
  {
    day: 17,
    title: 'App Service',
    objective: 'Learn to configure Web Apps, deployments, and slots.',
    requirement: 'Theory is free',
    kind: 'theory',
    services: ['App Service', 'Web Apps', 'Deployment slots'],
    guide:
      'Study app settings and connection strings, deployment sources (for example, GitHub Actions or ZIP deploy), and how deployment slots enable warm-up and swap. Learn which settings are "sticky" to a slot.',
    checklist: [
      'Complete the App Service module',
      'Note how a slot swap works and why it reduces downtime',
      'Identify which settings stay with a slot after a swap',
      'Preview Lab 09a (supporting link)',
    ],
    checks: [
      {
        question: 'You mark an app setting as a "deployment slot setting". What happens during a swap?',
        options: [
          'The setting moves with the app to the other slot',
          'The setting stays with its slot',
          'The setting is deleted',
          'The swap is blocked',
        ],
        answer: 1,
        explanation: 'Slot-specific (sticky) settings remain with the slot, which is how staging and production keep different values such as connection strings.',
      },
      {
        question: 'What is the main benefit of deploying to a staging slot and then swapping?',
        options: [
          'It lowers the plan price',
          'Instances are warmed up before production traffic, reducing downtime',
          'It enables a custom domain',
          'It removes the need for TLS certificates',
        ],
        answer: 1,
        explanation: 'The staging slot is warmed up first; the swap then redirects traffic, giving near-zero downtime and an easy rollback by swapping back.',
      },
    ],
  },
  {
    day: 18,
    title: 'Lab 09a: Web Apps',
    objective: 'Deploy a test Web App and review its logs.',
    requirement: 'App Service may incur charges',
    kind: 'lab',
    services: ['App Service', 'Deployment slots', 'App Service logs'],
    guide:
      'Follow the lab, create a staging slot, and perform a swap. Then enable logging and use Log stream to watch requests in real time. Delete the resources when done.',
    checklist: [
      'Create the Web App and a staging slot',
      'Deploy to staging and swap to production',
      'Enable App Service logs and open Log stream',
      'Delete the resource group when finished',
    ],
    checks: [
      {
        question: 'Which feature shows application and web server logs in near real time?',
        options: ['Activity log', 'Log stream', 'Advisor', 'Deployment center'],
        answer: 1,
        explanation: 'Log stream displays logs as they are written once App Service logging is enabled.',
      },
    ],
  },
  {
    day: 19,
    title: 'Azure Container Instances',
    objective: 'Compare ACI, Container Apps, and App Service.',
    requirement: 'Theory is free',
    kind: 'theory',
    services: ['Azure Container Instances', 'Azure Container Apps', 'App Service'],
    guide:
      'Map each service to a scenario: ACI for running a container quickly without orchestration, Container Apps for serverless microservices with event-driven scaling (including scale to zero), and App Service for web apps that benefit from its platform features.',
    checklist: [
      'Complete the Container Instances module',
      'Write one ideal scenario for ACI, Container Apps, and App Service',
      'Learn what a container group is',
      'Preview Lab 09b (supporting link)',
    ],
    checks: [
      {
        question: 'In ACI, what is a collection of containers scheduled on the same host and sharing lifecycle, network, and storage?',
        options: ['Pod set', 'Container group', 'Revision', 'Node pool'],
        answer: 1,
        explanation: 'A container group is the top-level ACI resource; its containers share a host, network, and storage volumes.',
      },
      {
        question: 'Which service supports scaling to zero based on HTTP traffic or events, aimed at microservices?',
        options: ['Azure Container Apps', 'Azure Container Instances', 'App Service Basic tier', 'Virtual Machine Scale Sets'],
        answer: 0,
        explanation: 'Azure Container Apps uses KEDA-based scale rules and can scale to zero, which suits event-driven microservices.',
      },
    ],
  },
  {
    day: 20,
    title: 'Labs 09b and 09c',
    objective: 'Run a container in Azure and review its configuration.',
    requirement: 'Services incur charges',
    kind: 'lab',
    services: ['Azure Container Instances', 'Azure Container Apps'],
    guide:
      'Complete Lab 09b (Container Instances) and Lab 09c (Container Apps). Compare how each exposes the app, how you view logs, and how scaling is configured. Delete everything at the end.',
    checklist: [
      'Deploy a container with ACI and open its public endpoint',
      'Deploy a Container App and review its ingress and scale settings',
      'Compare the two experiences in your notes',
      'Delete the resource groups when finished',
    ],
    checks: [
      {
        question: 'Which restart policies does Azure Container Instances support?',
        options: ['Always, OnFailure, Never', 'Always and Manual', 'Immediate and Delayed', 'Auto and Off'],
        answer: 0,
        explanation: 'ACI supports Always (default), OnFailure, and Never — useful for distinguishing long-running services from run-once tasks.',
      },
    ],
  },
  {
    day: 21,
    title: 'Storage Accounts',
    objective: 'Compare Azure Storage account types and redundancy options.',
    requirement: 'Theory is free',
    kind: 'theory',
    services: ['Storage accounts', 'LRS', 'ZRS', 'GRS', 'GZRS'],
    guide:
      'Learn the redundancy options as a ladder: LRS (one datacenter), ZRS (across zones in one region), GRS/RA-GRS (LRS plus an asynchronous copy in a paired region), GZRS/RA-GZRS (ZRS plus a secondary region). "RA" means you can read from the secondary.',
    checklist: [
      'Complete the storage accounts module',
      'Draw the redundancy ladder from LRS to RA-GZRS',
      'Note which account type is recommended for most scenarios',
      'Preview Lab 07 (supporting link)',
    ],
    checks: [
      {
        question: 'Which redundancy option keeps three copies synchronously across availability zones in a single region?',
        options: ['LRS', 'ZRS', 'GRS', 'RA-GRS'],
        answer: 1,
        explanation: 'Zone-redundant storage (ZRS) replicates synchronously across three availability zones in the primary region.',
      },
      {
        question: 'Your app must read data from the secondary region even when the primary is available. Which option fits?',
        options: ['GRS', 'ZRS', 'RA-GRS', 'LRS'],
        answer: 2,
        explanation: 'Only read-access options (RA-GRS, RA-GZRS) allow reads from the secondary endpoint without a failover.',
      },
    ],
  },
  {
    day: 22,
    title: 'Blob Storage and Lifecycle',
    objective: 'Design rules to store blobs and move them between access tiers.',
    requirement: 'Theory is free',
    kind: 'theory',
    services: ['Blob Storage', 'Access tiers', 'Lifecycle management'],
    guide:
      'Understand the access tiers (Hot, Cool, Cold, Archive), their minimum retention periods, and rehydration from Archive. Then write a lifecycle management rule in plain language — for example, "move to Cool after 30 days, Archive after 180, delete after 365".',
    checklist: [
      'Complete the Blob Storage module',
      'List each tier with its early-deletion period',
      'Draft a lifecycle rule for a log-archive scenario in your notes',
    ],
    checks: [
      {
        question: 'Which tier has the lowest storage cost but requires rehydration (taking hours) before data can be read?',
        options: ['Hot', 'Cool', 'Cold', 'Archive'],
        answer: 3,
        explanation: 'Archive is offline storage; blobs must be rehydrated to an online tier before they can be read, which can take hours.',
      },
      {
        question: 'What is the minimum retention (early-deletion) period for the Cool tier?',
        options: ['7 days', '30 days', '90 days', '180 days'],
        answer: 1,
        explanation: 'Cool has a 30-day early-deletion period; Cold has 90 days and Archive 180 days.',
      },
    ],
  },
  {
    day: 23,
    title: 'Storage Security',
    objective: 'Learn to protect Storage with permissions and SAS tokens.',
    requirement: 'Do not use real secrets',
    kind: 'theory',
    services: ['Shared access signatures', 'Storage firewall', 'Microsoft Entra authorization', 'Encryption'],
    guide:
      'Compare the authorization options: Microsoft Entra ID with RBAC (preferred), shared access signatures (user delegation, service, and account SAS), and account keys. Learn how stored access policies make service SAS tokens revocable.',
    checklist: [
      'Complete the storage security module',
      'Compare the three SAS types in your notes',
      'Note how to revoke a SAS token',
    ],
    checks: [
      {
        question: 'Which SAS type is secured with Microsoft Entra credentials instead of an account key?',
        options: ['Account SAS', 'Service SAS', 'User delegation SAS', 'Ad hoc SAS'],
        answer: 2,
        explanation: 'A user delegation SAS is signed with a user delegation key obtained via Microsoft Entra ID, and is the recommended SAS type for Blob Storage.',
      },
      {
        question: 'A service SAS that is not associated with a stored access policy has leaked. How can you invalidate it?',
        options: [
          'Delete the container\'s metadata',
          'Regenerate the account key used to sign it',
          'Change the blob access tier',
          'Disable soft delete',
        ],
        answer: 1,
        explanation: 'An ad hoc SAS is valid until it expires or the signing key is regenerated. Stored access policies let you revoke without rotating keys.',
      },
    ],
  },
  {
    day: 24,
    title: 'Azure Files',
    objective: 'Compare Azure Files and Blob Storage and their use cases.',
    requirement: 'Theory is free',
    kind: 'theory',
    services: ['Azure Files', 'Azure File Sync', 'Blob Storage'],
    guide:
      'Azure Files offers managed file shares accessible over SMB or NFS, ideal for lift-and-shift of file servers. Blob Storage is object storage for unstructured data accessed over HTTP(S). Azure File Sync caches Azure file shares on Windows Servers with cloud tiering.',
    checklist: [
      'Complete the Azure Files and File Sync module',
      'Write two scenarios that fit Azure Files and two that fit Blob Storage',
      'List the Azure File Sync components (Storage Sync Service, sync group, server endpoint, cloud endpoint)',
    ],
    checks: [
      {
        question: 'Which port must be open outbound to mount an Azure file share over SMB?',
        options: ['443', '445', '3389', '2049'],
        answer: 1,
        explanation: 'SMB uses TCP port 445. Many ISPs block it, which is a common reason mounting fails from on-premises.',
      },
      {
        question: 'What does Azure File Sync provide?',
        options: [
          'Blob replication to another region',
          'Caching Azure file shares on Windows Servers with optional cloud tiering',
          'Automatic SAS rotation',
          'Conversion of blobs to files',
        ],
        answer: 1,
        explanation: 'File Sync keeps on-premises Windows Servers in sync with an Azure file share; cloud tiering keeps hot files local and tiers cold ones to Azure.',
      },
    ],
  },
  {
    day: 25,
    title: 'Lab 07: Storage',
    objective: 'Create test storage, upload a file, and verify access.',
    requirement: 'Small charges possible',
    kind: 'lab',
    services: ['Storage accounts', 'Blob Storage', 'Azure Files', 'Storage firewall'],
    guide:
      'Follow the lab: create a storage account, a container, and a file share. Upload a test file, generate a SAS, and test access from a browser. Then restrict network access and confirm the change takes effect.',
    checklist: [
      'Create the storage account and a blob container',
      'Upload a test file and access it with a short-lived SAS',
      'Create a file share',
      'Restrict access via the storage firewall and verify',
      'Delete the resource group when finished',
    ],
    checks: [
      {
        question: 'You want a storage account to accept traffic only from a specific subnet, without assigning it a private IP. What do you configure?',
        options: ['A private endpoint', 'A service endpoint plus storage firewall rules', 'A NAT gateway', 'Azure Bastion'],
        answer: 1,
        explanation: 'Service endpoints let the storage firewall allow traffic from selected subnets while the account keeps its public endpoint. Private endpoints assign a private IP instead.',
      },
    ],
  },
  {
    day: 26,
    title: 'VNets and CIDR',
    objective: 'Design a virtual network with appropriate subnets and IP ranges.',
    requirement: 'Theory is free',
    kind: 'theory',
    services: ['Virtual Network', 'Subnets', 'IP addressing'],
    guide:
      'Practice CIDR math until it feels automatic. Remember that Azure reserves five addresses in every subnet, plan non-overlapping ranges so you can peer later, and leave room for special subnets such as GatewaySubnet.',
    checklist: [
      'Complete the virtual networks module',
      'Calculate usable addresses for /24, /26, and /28 subnets',
      'Design a VNet with three subnets in your notes',
      'Preview Lab 04 (supporting link)',
    ],
    checks: [
      {
        question: 'How many IP addresses does Azure reserve in each subnet?',
        options: ['2', '3', '5', '8'],
        answer: 2,
        explanation: 'Azure reserves the first four addresses and the last address of every subnet: network, default gateway, two for DNS, and broadcast.',
      },
      {
        question: 'How many usable IP addresses does a /24 subnet provide in Azure?',
        options: ['256', '254', '251', '250'],
        answer: 2,
        explanation: 'A /24 has 256 addresses; minus the 5 Azure reserves gives 251 usable.',
      },
    ],
  },
  {
    day: 27,
    title: 'Lab 04: Networking',
    objective: 'Create VNets and subnets and verify their connectivity.',
    requirement: 'Charges depend on deployed resources',
    kind: 'lab',
    services: ['Virtual Network', 'Network security groups', 'Azure DNS'],
    guide:
      'Build the lab network and test connectivity between resources. Keep an eye on what is created: VNets and subnets are free, but VMs and public IPs used for testing are not.',
    checklist: [
      'Create the VNets and subnets from the lab',
      'Configure the NSG and DNS steps as instructed',
      'Verify connectivity between test resources',
      'Delete the resource group when finished',
    ],
    checks: [
      {
        question: 'Can two VNets with overlapping address spaces be peered?',
        options: ['Yes, always', 'Yes, if they are in the same region', 'No', 'Only with global peering'],
        answer: 2,
        explanation: 'Peered VNets must have non-overlapping address spaces. This is why IP planning matters from day one.',
      },
      {
        question: 'By default, can VMs in different subnets of the same VNet communicate?',
        options: ['No, you must add a route table', 'Yes, through system routes, unless an NSG blocks it', 'Only if they share an availability set', 'Only through a VPN gateway'],
        answer: 1,
        explanation: 'Azure system routes allow traffic between subnets of the same VNet. NSGs can restrict it.',
      },
    ],
  },
  {
    day: 28,
    title: 'NSGs and ASGs',
    objective: 'Configure NSG rules and explain which ones take priority.',
    requirement: 'Free',
    kind: 'theory',
    services: ['Network security groups', 'Application security groups'],
    guide:
      'Learn how NSG rules are evaluated: by priority, lowest number first, stopping at the first match. Know the default rules and how subnet-level and NIC-level NSGs combine. Use application security groups to write rules by workload role instead of IP address.',
    checklist: [
      'Complete the NSG module',
      'Write out the default inbound and outbound rules',
      'Explain the evaluation order for an NSG on both subnet and NIC',
      'Answer the knowledge check below',
    ],
    checks: [
      {
        question: 'Two NSG rules match the same traffic: priority 200 Deny and priority 300 Allow. What happens?',
        options: ['Traffic is allowed', 'Traffic is denied', 'Both rules are logged and traffic is allowed', 'The NSG is invalid'],
        answer: 1,
        explanation: 'Rules are processed in priority order (lower number first) and processing stops at the first match, so the Deny at 200 wins.',
      },
      {
        question: 'What is an application security group (ASG) used for?',
        options: [
          'Encrypting traffic between VMs',
          'Grouping VMs by role so NSG rules can reference the group instead of IP addresses',
          'Load balancing across VMs',
          'Assigning RBAC roles to applications',
        ],
        answer: 1,
        explanation: 'ASGs let you define rules such as "allow web-servers to talk to db-servers on 1433" without maintaining IP lists.',
      },
    ],
  },
  {
    day: 29,
    title: 'Peering and Routing',
    objective: 'Design a hub-and-spoke network with peering and routes.',
    requirement: 'Free',
    kind: 'theory',
    services: ['VNet peering', 'User-defined routes', 'Hub-and-spoke'],
    guide:
      'Peering is non-transitive: spokes peered to a hub cannot reach each other unless you route through a network virtual appliance or gateway in the hub. Learn user-defined routes (UDRs), next-hop types, and gateway transit.',
    checklist: [
      'Complete the VNet peering module',
      'Complete the routes module (supporting link)',
      'Draw a hub-and-spoke diagram with an NVA in your notes',
      'Note the settings needed for gateway transit',
    ],
    checks: [
      {
        question: 'Spoke A and Spoke B are each peered to a hub. Can VMs in Spoke A reach Spoke B by default?',
        options: ['Yes, peering is transitive', 'No, peering is not transitive', 'Yes, if they are in the same region', 'Only over IPv6'],
        answer: 1,
        explanation: 'Peering is non-transitive. Use UDRs pointing to an NVA/firewall in the hub, or peer the spokes directly.',
      },
      {
        question: 'Which next-hop type sends traffic to a firewall VM in the hub?',
        options: ['Internet', 'Virtual network gateway', 'Virtual appliance', 'None'],
        answer: 2,
        explanation: 'The Virtual appliance next hop forwards traffic to the IP address of an NVA, such as a firewall.',
      },
      {
        question: 'Spokes must use the hub\'s VPN gateway. What do you configure?',
        options: [
          '"Allow gateway transit" on the hub peering and "Use remote gateways" on the spoke peering',
          'A second VPN gateway in each spoke',
          'Service endpoints on the hub',
          'Global peering only',
        ],
        answer: 0,
        explanation: 'Gateway transit lets peered spokes use the hub\'s gateway once both sides of the peering are configured.',
      },
    ],
  },
  {
    day: 30,
    title: 'Lab 05: Connectivity',
    objective: 'Practice connecting two virtual networks.',
    requirement: 'VPN Gateway is expensive',
    kind: 'lab',
    services: ['VNet peering', 'VPN Gateway', 'Network Watcher'],
    guide:
      'Use peering for the lab connectivity and avoid deploying a VPN gateway unless you are prepared for the cost and provisioning time. Verify connectivity, then delete everything.',
    checklist: [
      'Create two VNets with non-overlapping ranges',
      'Configure peering in both directions',
      'Test connectivity (for example, with Network Watcher)',
      'Delete the resource groups when finished',
    ],
    checks: [
      {
        question: 'What must the dedicated subnet for a VPN gateway be named?',
        options: ['VpnSubnet', 'GatewaySubnet', 'AzureGatewaySubnet', 'HubSubnet'],
        answer: 1,
        explanation: 'Virtual network gateways must be deployed into a subnet named exactly GatewaySubnet.',
      },
      {
        question: 'What does global VNet peering connect?',
        options: ['VNets in different Azure regions', 'VNets in different tenants only', 'On-premises networks', 'Subnets inside one VNet'],
        answer: 0,
        explanation: 'Global peering connects VNets across regions over the Microsoft backbone.',
      },
    ],
  },
]
