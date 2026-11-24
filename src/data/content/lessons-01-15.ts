import type { LessonContent } from './types'

/** Days 1–15: Identity, Governance, Compute. Knowledge checks are original study aids, not exam questions. */
export const LESSONS_01_15: LessonContent[] = [
  {
    day: 1,
    title: 'AZ-104 Diagnostic Assessment',
    objective: 'Take the initial practice assessment and write down your three weakest topics.',
    requirement: 'Free',
    kind: 'assessment',
    services: ['Practice Assessment', 'Study guide'],
    guide:
      'Start with a baseline, not with studying. Sign in on the certification page and take the free Microsoft Practice Assessment without looking anything up. Then compare your results against the skills outline in the official study guide so you know where the next 44 days should focus.',
    checklist: [
      'Open the certification page and start the free Practice Assessment',
      'Answer every question without external help',
      'Record your score under Progress → Practice scores',
      'Log your three weakest topics in the Mistake Journal',
      'Skim the "Skills measured" section of the study guide',
    ],
  },
  {
    day: 2,
    title: 'Microsoft Entra ID',
    objective: 'Understand how users and resources are organized in Azure.',
    requirement: 'Free',
    kind: 'theory',
    services: ['Microsoft Entra ID', 'Management groups', 'Subscriptions', 'Resource groups'],
    guide:
      'Focus on two hierarchies and how they connect. Identity lives in a Microsoft Entra tenant (users, groups, app registrations). Resources live in the management group → subscription → resource group → resource hierarchy. Every subscription trusts exactly one tenant for authentication.',
    checklist: [
      'Complete the Microsoft Entra ID module',
      'Review the core architectural components module (supporting link)',
      'Sketch the tenant ↔ subscription ↔ resource group relationship in your notes',
      'Explain in one sentence the difference between a tenant and a subscription',
    ],
    checks: [
      {
        question: 'Which object represents a dedicated instance of Microsoft Entra ID for an organization?',
        options: ['Management group', 'Tenant', 'Subscription', 'Resource group'],
        answer: 1,
        explanation: 'A tenant is the organization\'s dedicated Microsoft Entra ID instance. Subscriptions trust a tenant for identity; management groups and resource groups organize resources, not identities.',
      },
      {
        question: 'What is the correct order of the Azure resource hierarchy, from broadest to narrowest?',
        options: [
          'Subscription → Management group → Resource group → Resource',
          'Management group → Subscription → Resource group → Resource',
          'Resource group → Subscription → Management group → Resource',
          'Tenant → Resource group → Subscription → Resource',
        ],
        answer: 1,
        explanation: 'Management groups contain subscriptions, subscriptions contain resource groups, and resource groups contain resources. Policies and RBAC assignments inherit down this hierarchy.',
      },
    ],
  },
  {
    day: 3,
    title: 'Users and Groups',
    objective: 'Learn to create users and groups and configure password recovery.',
    requirement: 'Entra ID P1/P2 needed for advanced options',
    kind: 'theory',
    services: ['Microsoft Entra ID', 'Self-service password reset', 'Groups'],
    guide:
      'Learn the user types (member vs. guest), the group types (security vs. Microsoft 365), and the membership types (assigned vs. dynamic). Then study how self-service password reset (SSPR) is scoped and which authentication methods users register. Note which features need a premium license.',
    checklist: [
      'Complete the identities module (users, groups, membership types)',
      'Complete the self-service password reset module',
      'List which features need Entra ID P1 or P2 in your notes',
      'Answer the knowledge check below',
    ],
    checks: [
      {
        question: 'You want users to be added to a group automatically when their Department attribute is "Finance". Which membership type do you use?',
        options: ['Assigned', 'Dynamic user', 'Dynamic device', 'Microsoft 365 owner-managed'],
        answer: 1,
        explanation: 'Dynamic user membership evaluates rules against user attributes such as department. Dynamic membership requires a Microsoft Entra ID P1 license.',
      },
      {
        question: 'Which group type is primarily designed to grant access to shared resources such as Azure resources?',
        options: ['Microsoft 365 group', 'Distribution list', 'Security group', 'Guest group'],
        answer: 2,
        explanation: 'Security groups are used to manage member access to shared resources. Microsoft 365 groups are designed for collaboration (shared mailbox, calendar, files).',
      },
    ],
  },
  {
    day: 4,
    title: 'Lab 01: Identities',
    objective: 'Create a test user and a test group in Entra ID.',
    requirement: 'Tenant access and permissions required',
    kind: 'lab',
    services: ['Microsoft Entra ID', 'Users', 'Groups', 'B2B guests'],
    guide:
      'Follow the official lab step by step in a test tenant. Use obviously fake names, never real personal data. As you go, note which role you need for each action (for example, User Administrator to create users).',
    checklist: [
      'Confirm you have a test tenant and sufficient permissions',
      'Create a test user and set its usage location',
      'Create a security group and add the user',
      'Invite a guest user (optional, if the lab includes it)',
      'Write down each portal path you used in your notes',
    ],
    checks: [
      {
        question: 'A partner from another organization is invited through B2B collaboration. What is their user type in your tenant by default?',
        options: ['Member', 'Guest', 'External admin', 'Service principal'],
        answer: 1,
        explanation: 'Invited B2B collaboration users appear with the Guest user type by default, which applies more restrictive default permissions.',
      },
      {
        question: 'Which user property must be set before you can assign a license to the user?',
        options: ['Job title', 'Manager', 'Usage location', 'Employee ID'],
        answer: 2,
        explanation: 'License assignment requires the user\'s usage location because service availability varies by country/region.',
      },
    ],
  },
  {
    day: 5,
    title: 'RBAC and Scopes',
    objective: 'Identify which RBAC roles to grant and where to assign them.',
    requirement: 'Role assignment requires permissions',
    kind: 'theory',
    services: ['Azure RBAC', 'Role assignments', 'Scopes'],
    guide:
      'A role assignment has three parts: security principal (who), role definition (what), and scope (where). Memorize the four fundamental built-in roles — Owner, Contributor, Reader, User Access Administrator — and remember that assignments inherit down from the scope where they are made.',
    checklist: [
      'Complete the RBAC module',
      'Write the who / what / where model of a role assignment in your notes',
      'Compare Owner, Contributor, Reader, and User Access Administrator',
      'Preview the Lab 02a instructions (supporting link)',
    ],
    checks: [
      {
        question: 'Which built-in role can manage all resources but cannot grant access to others?',
        options: ['Owner', 'Contributor', 'Reader', 'User Access Administrator'],
        answer: 1,
        explanation: 'Contributor has full management rights over resources but excludes role assignment. Owner can do both; User Access Administrator manages access only.',
      },
      {
        question: 'You assign the Reader role at the subscription scope. Where does it apply?',
        options: [
          'Only to the subscription object itself',
          'To every resource group and resource in that subscription',
          'To every subscription in the tenant',
          'Only to resource groups created after the assignment',
        ],
        answer: 1,
        explanation: 'Azure RBAC assignments are inherited by child scopes: resource groups and resources within the subscription, including ones created later.',
      },
    ],
  },
  {
    day: 6,
    title: 'Lab 02a: RBAC',
    objective: 'Practice assigning and verifying RBAC permissions.',
    requirement: 'Elevated permissions may be required',
    kind: 'lab',
    services: ['Azure RBAC', 'Management groups', 'Custom roles'],
    guide:
      'Work through the lab and verify every assignment using "Check access" on the Access control (IAM) blade. If the lab creates a custom role, read its JSON and identify the Actions, NotActions, and AssignableScopes sections.',
    checklist: [
      'Create or review a management group',
      'Assign a built-in role and verify it with Check access',
      'Review the custom role definition JSON',
      'Remove test assignments when finished',
    ],
    checks: [
      {
        question: 'Which of these scopes is the broadest for an Azure RBAC role assignment?',
        options: ['Resource', 'Resource group', 'Subscription', 'Management group'],
        answer: 3,
        explanation: 'Management groups sit above subscriptions, so assignments there are inherited by every subscription they contain.',
      },
      {
        question: 'Which property of a custom role definition limits where the role can be assigned?',
        options: ['Actions', 'NotActions', 'AssignableScopes', 'DataActions'],
        answer: 2,
        explanation: 'AssignableScopes lists the management groups, subscriptions, or resource groups where the custom role is available for assignment.',
      },
    ],
  },
  {
    day: 7,
    title: 'Policy, Tags, and Locks',
    objective: 'Compare Azure Policy, tags, and resource locks.',
    requirement: 'Free',
    kind: 'theory',
    services: ['Azure Policy', 'Tags', 'Resource locks'],
    guide:
      'These three tools solve different problems. Policy enforces or audits rules about resource properties. Tags are metadata for organization and cost reporting. Locks protect resources from accidental deletion or change, regardless of RBAC permissions.',
    checklist: [
      'Complete the Azure Policy module',
      'Build a three-column comparison table: Policy vs. tags vs. locks',
      'Note the two lock levels and what each blocks',
      'Answer the knowledge check below',
    ],
    checks: [
      {
        question: 'You must prevent a resource from being deleted while still allowing configuration changes. What do you use?',
        options: ['ReadOnly lock', 'CanNotDelete (Delete) lock', 'A Deny policy on all writes', 'A tag named "protected"'],
        answer: 1,
        explanation: 'A CanNotDelete lock (shown as "Delete" in the portal) allows reads and modifications but blocks deletion. ReadOnly blocks modifications too.',
      },
      {
        question: 'Do resources automatically inherit tags from their resource group?',
        options: [
          'Yes, always',
          'Yes, but only for new resources',
          'No; you can use Azure Policy to apply or inherit tags',
          'No, and tags cannot be applied to resource groups',
        ],
        answer: 2,
        explanation: 'Tags are not inherited by default. Built-in policies (for example, to inherit a tag from the resource group) can add them automatically.',
      },
    ],
  },
  {
    day: 8,
    title: 'Lab 02b: Policies',
    objective: 'Apply a policy and check whether resources comply with it.',
    requirement: 'Azure subscription required',
    kind: 'lab',
    services: ['Azure Policy', 'Initiatives', 'Remediation'],
    guide:
      'Assign a policy, then watch the compliance view. Compliance evaluation is not instantaneous, so plan for a short wait. For policies with Modify or DeployIfNotExists effects, note that existing resources need a remediation task.',
    checklist: [
      'Assign a built-in policy at resource group scope',
      'Create a resource that violates it and observe the result',
      'Review the compliance dashboard',
      'Delete the assignment and test resources afterwards',
    ],
    checks: [
      {
        question: 'Which policy effect can add or change a tag when a resource is created or updated?',
        options: ['Deny', 'Audit', 'Modify', 'Disabled'],
        answer: 2,
        explanation: 'Modify can add, replace, or remove tags and certain properties. Existing non-compliant resources are fixed through a remediation task.',
      },
      {
        question: 'What is a group of policy definitions assigned together called?',
        options: ['Blueprint', 'Initiative', 'Management group', 'Policy exemption'],
        answer: 1,
        explanation: 'An initiative (policy set definition) bundles several policy definitions so they can be assigned and tracked as one unit.',
      },
    ],
  },
  {
    day: 9,
    title: 'Cost Management',
    objective: 'Review costs and configure a budget with alerts.',
    requirement: 'Billing access optional',
    kind: 'theory',
    services: ['Cost Management', 'Budgets', 'Pricing calculator'],
    guide:
      'Learn the cost analysis views (by service, resource group, tag) and how budgets work. A budget evaluates spending against thresholds and sends alerts; it does not stop resources by itself. Set up a small budget on your study subscription — it protects you for the rest of the course.',
    checklist: [
      'Complete the cost management module',
      'Explore Cost analysis grouped by resource group',
      'Create a budget with an alert on your study subscription (if you have access)',
      'Note the difference between the Pricing calculator and Cost analysis',
    ],
    checks: [
      {
        question: 'Your budget reaches its 100% threshold. What happens by default?',
        options: [
          'All resources in scope are stopped',
          'Alert notifications are sent; resources keep running',
          'The subscription is disabled',
          'New deployments are blocked',
        ],
        answer: 1,
        explanation: 'Budgets trigger notifications (and optionally action groups). They do not stop resources unless you automate that yourself.',
      },
      {
        question: 'Which tool estimates the cost of resources before you deploy them?',
        options: ['Cost analysis', 'Azure Advisor', 'Pricing calculator', 'Azure Monitor'],
        answer: 2,
        explanation: 'The Azure Pricing calculator estimates costs for planned resources. Cost analysis reports on actual spending.',
      },
    ],
  },
  {
    day: 10,
    title: 'Governance Review',
    objective: 'Review governance and work through practice questions.',
    requirement: 'Video recorded before 2026',
    kind: 'review',
    services: ['Azure RBAC', 'Azure Policy', 'Resource locks', 'Cost Management'],
    guide:
      'Watch the governance sections of John Savill\'s cram video, pausing to restate each concept in your own words. Because the video predates 2026, cross-check product names and features against the current study guide.',
    checklist: [
      'Watch the identity and governance portion of the cram video',
      'Re-read your notes from Days 1–9',
      'Update the Mistake Journal with any topics you still find confusing',
      'Answer the review questions below',
    ],
    checks: [
      {
        question: 'An Owner tries to delete a resource group that has a CanNotDelete lock. What happens?',
        options: [
          'The deletion succeeds because Owner overrides locks',
          'The deletion fails until the lock is removed',
          'Only empty resources are deleted',
          'The lock is removed automatically',
        ],
        answer: 1,
        explanation: 'Locks apply to all users regardless of role. Someone with permission to manage locks must remove the lock first.',
      },
      {
        question: 'Why can a ReadOnly lock on a storage account cause unexpected failures?',
        options: [
          'It encrypts all blobs',
          'It blocks listing account keys, because that is a POST operation',
          'It deletes the account after 30 days',
          'It disables the storage firewall',
        ],
        answer: 1,
        explanation: 'ReadOnly locks block write operations, and List Keys is a POST action. Tools that rely on account keys may therefore fail.',
      },
    ],
  },
  {
    day: 11,
    title: 'Cloud Shell and CLI',
    objective: 'Practice basic commands with Azure CLI and Cloud Shell.',
    requirement: 'Cloud Shell may use a storage account',
    kind: 'theory',
    services: ['Azure Cloud Shell', 'Azure CLI', 'Azure PowerShell'],
    guide:
      'Open Cloud Shell from the portal and practice the basic command patterns: az group list, az group create, az resource list, and --output table. Learn the difference between an ephemeral session and one backed by a file share.',
    checklist: [
      'Complete the Cloud Shell module',
      'Run az account show and az group list --output table',
      'Create and delete a test resource group from the CLI',
      'Save your most useful commands in your lesson notes',
    ],
    checks: [
      {
        question: 'Which shell experiences does Azure Cloud Shell offer?',
        options: ['Bash and PowerShell', 'Only Bash', 'Only PowerShell', 'Command Prompt and Bash'],
        answer: 0,
        explanation: 'Cloud Shell provides both Bash and PowerShell, with Azure CLI and Azure PowerShell preinstalled.',
      },
      {
        question: 'Which command creates a resource group named rg-study in East US?',
        options: [
          'az group new rg-study --region eastus',
          'az group create --name rg-study --location eastus',
          'az resource create --group rg-study eastus',
          'New-AzResourceGroup -Name rg-study',
        ],
        answer: 1,
        explanation: 'az group create requires --name and --location. (New-AzResourceGroup is the PowerShell equivalent but also needs -Location.)',
      },
    ],
  },
  {
    day: 12,
    title: 'ARM and Bicep',
    objective: 'Understand ARM templates, Bicep, and their parameters.',
    requirement: 'Free if you do not deploy',
    kind: 'theory',
    services: ['ARM templates', 'Bicep', 'Azure Resource Manager'],
    guide:
      'Learn the sections of an ARM template (parameters, variables, resources, outputs) and how Bicep expresses the same thing with cleaner syntax. Pay attention to deployment modes: Incremental (default) and Complete.',
    checklist: [
      'Complete the ARM template module',
      'Identify parameters, variables, resources, and outputs in a sample template',
      'Write down how Incremental and Complete modes differ',
      'Preview Lab 03 (supporting link)',
    ],
    checks: [
      {
        question: 'Which ARM template section lets you supply different values at deployment time?',
        options: ['variables', 'parameters', 'outputs', 'functions'],
        answer: 1,
        explanation: 'Parameters receive values when the template is deployed. Variables are computed inside the template.',
      },
      {
        question: 'Which deployment mode deletes resources in the resource group that are not defined in the template?',
        options: ['Incremental', 'Complete', 'Validate', 'What-if'],
        answer: 1,
        explanation: 'Complete mode removes resources not in the template. Incremental (the default) leaves them untouched.',
      },
      {
        question: 'What happens to a Bicep file when it is deployed?',
        options: [
          'It is converted to an ARM JSON template',
          'It runs as a PowerShell script',
          'It is uploaded to a storage account and executed',
          'It is compiled to a container image',
        ],
        answer: 0,
        explanation: 'Bicep transpiles to ARM template JSON, which Azure Resource Manager then deploys.',
      },
    ],
  },
  {
    day: 13,
    title: 'Lab 03: ARM Templates',
    objective: 'Deploy or validate an ARM template and review the result.',
    requirement: 'Charges possible',
    kind: 'lab',
    services: ['ARM templates', 'Bicep', 'Template export'],
    guide:
      'Follow the lab. If you want to avoid charges, use what-if or validation instead of a full deployment. Review the deployment history on the resource group to see the inputs and outputs of each deployment.',
    checklist: [
      'Export or open the lab template',
      'Run a what-if or validation before deploying',
      'Deploy (optional) and review the Deployments blade',
      'Delete the resource group when finished',
    ],
    checks: [
      {
        question: 'Which command previews the changes a template deployment would make without applying them?',
        options: ['az deployment group what-if', 'az deployment group export', 'az group show', 'az deployment group cancel'],
        answer: 0,
        explanation: 'what-if compares the template with the current state and reports creates, modifies, and deletes without deploying.',
      },
      {
        question: 'Where in the portal can you generate a template from existing resources?',
        options: ['Cost analysis', 'Export template on the resource group', 'Activity log', 'Azure Advisor'],
        answer: 1,
        explanation: 'The Export template option on a resource group (or resource) generates a template representing its current resources.',
      },
    ],
  },
  {
    day: 14,
    title: 'VMs and Availability',
    objective: 'Compare virtual machine sizes, disks, and availability options.',
    requirement: 'Theory is free',
    kind: 'theory',
    services: ['Virtual Machines', 'Managed disks', 'Availability sets', 'Availability zones', 'Virtual Machine Scale Sets'],
    guide:
      'Understand the protection each option offers: availability sets spread VMs across fault and update domains inside a datacenter; availability zones spread VMs across physically separate datacenters in a region; scale sets add automatic scaling of identical VMs.',
    checklist: [
      'Complete the virtual machines module',
      'Complete the VM availability module (supporting link)',
      'Compare availability sets vs. zones in your notes',
      'List the managed disk types (Standard HDD, Standard SSD, Premium SSD, Ultra)',
    ],
    checks: [
      {
        question: 'What does an availability zone protect against that an availability set does not?',
        options: [
          'A single rack failure',
          'Planned host maintenance',
          'The failure of an entire datacenter',
          'Operating-system crashes',
        ],
        answer: 2,
        explanation: 'Availability sets protect within a datacenter (fault and update domains). Zones are physically separate datacenters, so they survive a datacenter-level failure.',
      },
      {
        question: 'In an availability set, what is a fault domain?',
        options: [
          'A group of VMs updated at the same time',
          'A group of hardware sharing a common power source and network switch',
          'A separate Azure region',
          'A subnet dedicated to VMs',
        ],
        answer: 1,
        explanation: 'Fault domains share power and networking; update domains are groups rebooted together during planned maintenance.',
      },
    ],
  },
  {
    day: 15,
    title: 'Lab 08: Virtual Machines',
    objective: 'Create a test VM, verify it, and delete its resources.',
    requirement: 'Virtual machines incur charges',
    kind: 'lab',
    services: ['Virtual Machines', 'Virtual Machine Scale Sets', 'Managed disks'],
    guide:
      'Use the smallest VM size the lab allows and set an auto-shutdown schedule. When you finish, delete the entire resource group so the disks, NICs, and public IPs are removed too — stopping the VM is not enough to avoid all charges.',
    checklist: [
      'Confirm your budget alert is active',
      'Deploy the lab VM (smallest size available)',
      'Connect and verify the VM works',
      'Resize or add a data disk if the lab requires it',
      'Delete the resource group when finished',
    ],
    checks: [
      {
        question: 'How do you stop paying for a VM\'s compute while keeping the VM?',
        options: [
          'Shut down the OS from inside the VM',
          'Stop (deallocate) the VM from Azure',
          'Remove its public IP',
          'Detach its data disks',
        ],
        answer: 1,
        explanation: 'Only a deallocated VM stops compute billing. Shutting down from inside the OS leaves it "Stopped" but still allocated. Disks continue to be billed either way.',
      },
      {
        question: 'What usually happens when you resize a running VM?',
        options: ['Nothing, it is instant', 'The VM restarts', 'The VM is deleted and recreated with a new disk', 'Its IP addresses change permanently'],
        answer: 1,
        explanation: 'Resizing a running VM causes a restart. If the new size is not available on the current hardware cluster, the VM may need to be deallocated first.',
      },
    ],
  },
]
