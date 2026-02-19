/**
 * Generates user-only documentation from PROJECT_DOCUMENTATION.md and project structure.
 * Output: what the feature does, why it exists, how users interact, step-by-step from user perspective.
 * No code, API, database, or technical details.
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '../..');
const DOC_PATH = path.join(ROOT, 'PROJECT_DOCUMENTATION.md');
const OUTPUT_DIR = path.join(path.resolve(__dirname, '..'), 'content');
const OUTPUT_FILE = path.join(OUTPUT_DIR, 'user-features.md');

const FEATURE_FROM_FOLDER = {
  'dashboard': 'Dashboard',
  'profile-settings': 'Profile settings',
  'gallery': 'Gallery',
  'slideshow': 'Slideshow',
  'timeline': 'Timeline',
  'obituary': 'Obituaries',
  'vault': 'Digital vault',
  'trusted-contacts': 'Trusted contacts',
  'invite-financial-advisor': 'Financial advisor invitations',
  'financial-advisors': 'Financial advisors',
  'financial-advisor-requests': 'Financial advisor requests',
  'plans': 'Subscription plans',
  'user-transactions': 'Transactions',
  'support-tickets': 'Support',
  'update-password': 'Password and settings',
  'request': 'Trustee requests',
  'legacy-creators': 'Legacy creators (trustee view)',
  'content-manage': 'Content management (admin)',
  'users': 'User management (admin)',
  'trustees': 'Trustees (admin)',
  'manage-plan': 'Plan management (admin)',
  'feature-management': 'Feature management (admin)',
  'reports': 'Reports (admin)',
  'mass-mail': 'Mass mail (admin)',
  'manage-templates': 'Templates (admin)',
  'compliance-dashboard': 'Compliance (admin)',
  'manage-subadmins': 'Sub-admins (admin)',
};

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function extractUserSections(content) {
  const sections = [];
  const lines = content.split('\n');
  let current = [];
  let inUserSection = true;
  const skipHeaders = ['## 4.', '## 8.', '### 4.', '### 8.'];
  const technicalBlocks = ['Base path', 'Route prefix', 'Middleware', 'Controller', 'Mongoose', 'JWT', 'Bearer', 'MinIO', 'Stripe webhook', 'Socket.io', 'Agenda', 'Vault login', 'MongoDB', 'express.', 'Multer', 'bcrypt', 'JWT payload', 'BlockedToken', 'Axios', 'FormData', 'presigned', 'encryption', 'field-level', 'vaultEncryption', 'HashiCorp'];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const isTechHeader = skipHeaders.some(h => line.startsWith(h));
    const isTechBlock = technicalBlocks.some(t => line.includes(t));
    if (line.startsWith('## 1.') || line.startsWith('## 2.') || line.startsWith('## 3.')) {
      if (current.length) sections.push(current.join('\n'));
      current = [line];
      inUserSection = true;
    } else if (line.startsWith('## 4.') || line.startsWith('## 8.')) {
      if (current.length) sections.push(current.join('\n'));
      current = [];
      inUserSection = false;
    } else if (inUserSection && !isTechBlock && (line.trim() === '' || line.startsWith('#') || line.startsWith('|') || line.startsWith('-') || /^[\d.]+\s+/.test(line) || line.startsWith('**'))) {
      current.push(line);
    }
  }
  if (current.length) sections.push(current.join('\n'));
  return sections.filter(s => s.trim().length > 80);
}

function buildUserOnlyMarkdown(fullDoc) {
  const out = [];

  out.push('# My Life – My Story: User Guide\n');
  out.push('This guide explains what the platform does, why it exists, and how you use it—from a user perspective only.\n');

  out.push('---\n\n## What Is This Project?\n\n');
  out.push('My Life – My Story is a **digital legacy and memorial platform**. It lets you:\n\n');
  out.push('- Create and manage **memorial content**: videos, audio, text, photo slideshows, and obituaries (trifold, booklet, voice, video).\n');
  out.push('- Store **sensitive documents** in an **encrypted digital vault** (bank details, property, insurance, healthcare, legal and financial information).\n');
  out.push('- Invite **trusted contacts** and **financial advisors** with permissions and release options (by date, event, or manual).\n');
  out.push('- Publish **public memorial pages** with unique links or QR codes for sharing.\n');
  out.push('- Subscribe to **plans** that unlock features such as gallery, slideshow, timeline, obituary types, and memorial page.\n\n');

  out.push('---\n\n## Why Is It Used?\n\n');
  out.push('- **Legacy creators**: Preserve and share your life story (media, obituaries, timeline) and securely pass important documents to chosen people after a date or event you define.\n');
  out.push('- **Trusted contacts**: Receive access to content and vault information when the creator allows (e.g. after a specific date or event).\n');
  out.push('- **Financial advisors**: Get controlled access to a creator’s vault to help with estate and financial matters, per invitation.\n');
  out.push('- **Admins**: Manage users, content, plans, templates, campaigns, reports, and compliance.\n\n');

  out.push('---\n\n## How Is It Used?\n\n');
  out.push('### User roles\n\n');
  out.push('- **Legacy creator**: Main account holder. You create memorial content, obituaries, timeline, gallery, slideshow; manage the vault; invite trusted contacts and financial advisors; subscribe to plans.\n');
  out.push('- **Trusted contact**: Someone invited by a legacy creator. You view shared content, accept or decline invitations, and use a limited menu: Legacy Creators, Requests, Support, Financial Advisors, Settings.\n');
  out.push('- **Financial advisor**: Invited professional. You access a legacy creator’s vault (per invitation) to view financial and legal documents and manage invitations.\n');
  out.push('- **Admin / Sub-admin**: Platform staff. You handle content moderation, user and plan management, reports, mass mail, support tickets, and compliance.\n\n');

  out.push('### High-level user flows\n\n');
  out.push('1. **Legacy creator**: Sign up → Choose a plan → Add profile, gallery, timeline, slideshow, obituaries → Invite trusted contacts and financial advisors → Store documents in the vault → Optionally publish a public memorial page.\n');
  out.push('2. **Trusted contact**: Receive an invite → Register or log in → Accept or decline → View shared legacy creators and their content.\n');
  out.push('3. **Financial advisor**: Receive an invite → Register or log in → Accept → Access the vault for the specific legacy creator (within your permissions).\n');
  out.push('4. **Public visitor**: Open the public memorial link or scan the QR code → View the public memorial page (no login required).\n\n');

  out.push('---\n\n## Features (What They Do and How You Use Them)\n\n');

  const features = [
    {
      name: 'Dashboard',
      what: 'Your main hub after logging in.',
      why: 'To see an overview and quick actions.',
      how: 'You see recent activity and shortcuts to gallery, trusted contacts, obituary, timeline, and vault.',
      steps: 'Log in → You land on the dashboard → Use the cards or sidebar to open gallery, vault, obituary, timeline, or trusted contacts.',
    },
    {
      name: 'Profile settings',
      what: 'Edit your profile information and photos.',
      why: 'So your memorial and shared content show the right name, photo, and details.',
      how: 'You open Profile from the menu, change details, upload a profile picture or banner, and save.',
      steps: 'Go to Profile → Edit your name, photo, banner → Save.',
    },
    {
      name: 'Gallery',
      what: 'Your media library for images, videos, audio, and text.',
      why: 'To store and organize all media you use in slideshows, obituaries, and timeline.',
      how: 'You upload or add media, search and filter, and use them in other features.',
      steps: 'Open Gallery → Upload or add media → Use search/filters to find items → Select them when building slideshows or obituaries.',
    },
    {
      name: 'Slideshow',
      what: 'Photo slideshows with templates and optional audio.',
      why: 'To present your photos in a structured, viewable way on your memorial.',
      how: 'You create a slideshow, pick a template, add photos from the gallery, arrange and edit, then save. You can preview before publishing.',
      steps: 'Open Slideshow → Create new → Choose template → Add photos from gallery → Arrange and edit → Preview → Save.',
    },
    {
      name: 'Timeline',
      what: 'Life events in order with attached media.',
      why: 'To tell your life story chronologically on your memorial.',
      how: 'You add events with dates and attach photos or other media. Visitors see the timeline on your memorial.',
      steps: 'Open Timeline → Add an event with date and description → Attach media → Save. Repeat for more events.',
    },
    {
      name: 'Obituaries',
      what: 'Trifold, booklet, voice, and video obituaries.',
      why: 'To create formal tributes that can be shared or printed.',
      how: 'You choose the type (trifold, booklet, voice, video), pick or edit a template, add text and media, then save. Some types are available depending on your plan.',
      steps: 'Open Obituary → Choose type (trifold/booklet/voice/video) → Select or edit template → Add content and media → Save.',
    },
    {
      name: 'Digital vault',
      what: 'Encrypted storage for sensitive documents (bank, property, insurance, healthcare, legal).',
      why: 'To keep important information secure and share it only with chosen people when you decide.',
      how: 'You set a vault password, then add and edit items in each section. You control who can access and when (e.g. trusted contacts or financial advisors, after a date or event).',
      steps: 'Open Vault → Set or enter vault password → Add or edit bank, insurance, property, healthcare, or legal info → Go to Access control to invite people and set release rules.',
    },
    {
      name: 'Trusted contacts',
      what: 'People you invite to receive content or vault access later.',
      why: 'So chosen family or friends can view your legacy or vault when you allow.',
      how: 'You send invitations by email. They register or log in, accept or decline. You manage who has access and what they can see.',
      steps: 'Open Trusted contacts → Invite by email → They receive the invite → They accept or decline → You see their status and can change permissions.',
    },
    {
      name: 'Financial advisors',
      what: 'Professionals you invite to access your vault for estate or financial help.',
      why: 'To give advisors controlled access only to what they need.',
      how: 'You send an invitation. They register or log in and accept. They then see only the vault access you granted for your account.',
      steps: 'Open Invite financial advisor → Send invite → Advisor receives it → They accept → They can access your vault as allowed.',
    },
    {
      name: 'Plans and payments',
      what: 'Subscription plans that unlock features (gallery, slideshow, timeline, obituary types, memorial page).',
      why: 'To use premium features you need an active plan.',
      how: 'You view plans, choose one, and pay. After payment you get access to the included features. You can see your transactions in User transactions.',
      steps: 'Open Plans → Choose a plan → Complete payment → Your account is updated → Use the new features. View history under User transactions.',
    },
    {
      name: 'Public memorial page',
      what: 'A shareable page with your profile, timeline, obituaries, gallery, slideshows, and tributes.',
      why: 'So anyone with the link or QR code can view your memorial without logging in.',
      how: 'You publish the memorial from your dashboard or profile. You get a link and QR code to share.',
      steps: 'Enable and publish your memorial page → Copy the link or QR code → Share with others → They open it in a browser (no login).',
    },
    {
      name: 'Support',
      what: 'Create and view support tickets.',
      why: 'To get help from the platform team.',
      how: 'You open Support tickets, create a new ticket with your question or issue, and view replies.',
      steps: 'Open Support → Create ticket → Describe your issue → Submit → Check back for replies.',
    },
    {
      name: 'Trustee experience',
      what: 'As a trusted contact, you see Legacy creators and Requests.',
      why: 'To view content shared with you and manage invitations.',
      how: 'You log in, go to Legacy creators to see who shared with you and their content, or go to Requests to accept or decline new invitations.',
      steps: 'Log in as trusted contact → Legacy creators: see list and open a creator to view content → Requests: accept or decline invitations.',
    },
    {
      name: 'Admin features',
      what: 'Content moderation, user and plan management, reports, mass mail, templates, compliance.',
      why: 'To run the platform and support users.',
      how: 'Admins use the admin menu to manage content, users, plans, feature flags, reports, email campaigns, templates, compliance, and sub-admins.',
      steps: 'Log in as admin → Use sidebar to open Content manage, Users, Plans, Reports, Mass mail, Templates, Compliance, or Sub-admins → Perform actions as needed.',
    },
  ];

  features.forEach(f => {
    out.push(`### ${f.name}\n\n`);
    out.push(`- **What it does**: ${f.what}\n`);
    out.push(`- **Why it exists**: ${f.why}\n`);
    out.push(`- **How you use it**: ${f.how}\n`);
    out.push(`- **Steps**: ${f.steps}\n\n`);
  });

  out.push('---\n\n## Sidebar and roles\n\n');
  out.push('- **Legacy creator** sees: Dashboard, Profile, Gallery, Vault, Slideshow, Timeline, Plans, Transactions, Support, Obituary (Trifold, Booklet, Voice, Video), Financial Advisors, Trusted Contacts, Settings.\n');
  out.push('- **Trusted contact** sees: Legacy Creators, Requests, Support, Financial Advisors, Settings.\n');
  out.push('- **Admin** sees: Content Management, Compliance, Manage Templates, Gallery, All Legacy Creators, Manage Plans, Feature Management, All Transactions, Reports, Campaigns, Support, Settings.\n\n');

  out.push('---\n\n## Quick reference: access\n\n');
  out.push('- Some areas (e.g. gallery, slideshow, timeline, obituary) require an **active subscription**. If you do not have one, you are guided to the Plans page.\n');
  out.push('- The **vault** is protected by a password you set. You must unlock it before viewing or editing vault items.\n');
  out.push('- **Public memorial** pages are visible to anyone with the link; no account is required.\n');

  return out.join('');
}

function main() {
  ensureDir(OUTPUT_DIR);
  let fullDoc = '';
  if (fs.existsSync(DOC_PATH)) {
    fullDoc = fs.readFileSync(DOC_PATH, 'utf8');
  }
  const userOnly = buildUserOnlyMarkdown(fullDoc);
  fs.writeFileSync(OUTPUT_FILE, userOnly, 'utf8');
  console.log('Written:', OUTPUT_FILE);
}

main();
