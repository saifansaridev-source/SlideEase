/**
 * Centralized SlideEase™ Official Email Configuration
 * Single source of truth for all five official company email addresses,
 * role assignments, and sender identities.
 *
 * NOTE: Never place private credentials (such as RESEND_API_KEY) in this file
 * so it remains safe to import in both server and client modules.
 */

export const OFFICIAL_EMAILS = {
  ADMIN: 'admin@slideease.in',     // Website administration, critical alerts, operational & system notifications
  SUPPORT: 'support@slideease.in', // Customer support, returns, exchanges, refunds, shipping/order help & Reply-To
  CEO: 'ceo@slideease.in',         // Management, executive communication, partnerships & high-level escalations
  INFO: 'info@slideease.in',       // General product enquiries, business & website information
  CONTACT: 'contact@slideease.in', // Website contact form submissions & general customer messages
};

// Backwards-compatible named constants
export const ADMIN_EMAIL = OFFICIAL_EMAILS.ADMIN;
export const SUPPORT_EMAIL = OFFICIAL_EMAILS.SUPPORT;
export const CEO_EMAIL = OFFICIAL_EMAILS.CEO;
export const INFO_EMAIL = OFFICIAL_EMAILS.INFO;
export const CONTACT_EMAIL = OFFICIAL_EMAILS.CONTACT;

export const EMAIL_SENDERS = {
  ADMIN: `SlideEase Admin <${OFFICIAL_EMAILS.ADMIN}>`,
  SUPPORT: `SlideEase Support <${OFFICIAL_EMAILS.SUPPORT}>`,
  INFO: `SlideEase Information <${OFFICIAL_EMAILS.INFO}>`,
  CONTACT: `SlideEase Contact <${OFFICIAL_EMAILS.CONTACT}>`,
  CEO: `SlideEase Management <${OFFICIAL_EMAILS.CEO}>`,
};

export const EMAIL_ROLES = [
  {
    key: 'ADMIN',
    address: OFFICIAL_EMAILS.ADMIN,
    label: 'Administration & Operations',
    responsibilities: [
      'Critical website & operational alerts',
      'Admin order/refund operational BCCs',
      'System & backend error notifications',
      'Security alerts',
    ],
  },
  {
    key: 'SUPPORT',
    address: OFFICIAL_EMAILS.SUPPORT,
    label: 'Customer Support',
    responsibilities: [
      'Customer complaints & order support',
      'Return, exchange & refund communication',
      'Delivery & shipping issues',
      'Customer-facing Reply-To address',
    ],
  },
  {
    key: 'CEO',
    address: OFFICIAL_EMAILS.CEO,
    label: 'Executive & Management',
    responsibilities: [
      'Business & partnership enquiries',
      'Management & legal communication',
      'High-level escalation notifications',
    ],
  },
  {
    key: 'INFO',
    address: OFFICIAL_EMAILS.INFO,
    label: 'General Information',
    responsibilities: [
      'Product & general enquiries',
      'Website & business information',
      'Newsletter welcome emails',
    ],
  },
  {
    key: 'CONTACT',
    address: OFFICIAL_EMAILS.CONTACT,
    label: 'Website Contact Form',
    responsibilities: [
      'Contact form submissions',
      'General customer website messages',
    ],
  },
];

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://slideease.in').replace(/\/$/, '');
