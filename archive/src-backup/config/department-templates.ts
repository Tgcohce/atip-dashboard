// Common Canadian Government Department Form Configurations
// Add your specific department configurations here

export const DEPARTMENT_TEMPLATES = {
  // Template for most federal departments
  'federal-standard': {
    name: 'Federal Government (Standard Form)',
    url: '', // Department-specific URL
    fields: {
      firstName: { selector: '#firstName, input[name="firstName"]', type: 'input' },
      lastName: { selector: '#lastName, input[name="lastName"]', type: 'input' },
      email: { selector: '#email, input[name="email"], input[type="email"]', type: 'input' },
      phone: { selector: '#phone, input[name="phone"], input[type="tel"]', type: 'input' },
      address: { selector: '#address, input[name="address"]', type: 'input' },
      city: { selector: '#city, input[name="city"]', type: 'input' },
      province: { selector: '#province, select[name="province"]', type: 'select' },
      postalCode: { selector: '#postalCode, input[name="postalCode"]', type: 'input' },
      requestType: { selector: '#requestType, select[name="requestType"]', type: 'select' },
      subject: { selector: '#subject, input[name="subject"]', type: 'input' },
      description: { selector: '#description, textarea[name="description"]', type: 'textarea' },
      format: { selector: '#format, select[name="format"]', type: 'select' }, // Digital/Paper
    },
    submitButton: 'button[type="submit"], input[type="submit"], .submit-button',
    notes: 'Standard federal government ATI request form',
  },

  // Health Canada / Public Health Agency of Canada
  'health-canada': {
    name: 'Health Canada / PHAC',
    url: 'https://www.canada.ca/en/health-canada/corporate/transparency/access-information-privacy.html',
    fields: {
      firstName: { selector: '#firstName', type: 'input' },
      lastName: { selector: '#lastName', type: 'input' },
      email: { selector: '#email', type: 'input' },
      requestSubject: { selector: '#subject', type: 'input' },
      requestDetails: { selector: '#details', type: 'textarea' },
      preferredFormat: { selector: '#format', type: 'select' },
    },
    submitButton: '#submit',
    notes: 'Health Canada and PHAC use the same form',
  },

  // RCMP
  'rcmp': {
    name: 'Royal Canadian Mounted Police',
    url: 'https://www.rcmp-grc.gc.ca/en/access-information-and-privacy',
    fields: {
      fullName: { selector: '#fullName', type: 'input' },
      emailAddress: { selector: '#email', type: 'input' },
      telephoneNumber: { selector: '#phone', type: 'input' },
      requestDescription: { selector: '#description', type: 'textarea' },
      timeframe: { selector: '#timeframe', type: 'input' },
    },
    submitButton: 'button[type="submit"]',
    notes: 'RCMP-specific ATI portal',
  },

  // Immigration, Refugees and Citizenship Canada
  'ircc': {
    name: 'Immigration, Refugees and Citizenship Canada',
    url: 'https://www.canada.ca/en/immigration-refugees-citizenship/corporate/transparency/access-information-privacy.html',
    fields: {
      givenName: { selector: '#givenName', type: 'input' },
      surname: { selector: '#surname', type: 'input' },
      email: { selector: '#email', type: 'input' },
      requestType: { selector: '#requestType', type: 'select' },
      subjectMatter: { selector: '#subject', type: 'textarea' },
      dateRange: { selector: '#dateRange', type: 'input' },
    },
    submitButton: '#submitRequest',
    notes: 'IRCC ATI request form',
  },

  // Canada Revenue Agency
  'cra': {
    name: 'Canada Revenue Agency',
    url: 'https://www.canada.ca/en/revenue-agency/corporate/about-canada-revenue-agency-cra/access-information-privacy.html',
    fields: {
      firstName: { selector: '#firstName', type: 'input' },
      lastName: { selector: '#lastName', type: 'input' },
      email: { selector: '#email', type: 'input' },
      businessNumber: { selector: '#businessNumber', type: 'input' },
      requestDetails: { selector: '#requestDetails', type: 'textarea' },
      documentType: { selector: '#documentType', type: 'select' },
    },
    submitButton: 'button.submit',
    notes: 'CRA may require additional identification',
  },

  // Transport Canada
  'transport-canada': {
    name: 'Transport Canada',
    url: 'https://tc.canada.ca/en/corporate-services/access-information-privacy',
    fields: {
      name: { selector: '#name', type: 'input' },
      email: { selector: '#email', type: 'input' },
      subject: { selector: '#subject', type: 'input' },
      description: { selector: '#description', type: 'textarea' },
    },
    submitButton: '#submit',
    notes: 'Transport Canada ATI portal',
  },

  // Environment and Climate Change Canada
  'eccc': {
    name: 'Environment and Climate Change Canada',
    url: 'https://www.canada.ca/en/environment-climate-change/corporate/transparency.html',
    fields: {
      firstName: { selector: '#firstName', type: 'input' },
      lastName: { selector: '#lastName', type: 'input' },
      email: { selector: '#email', type: 'input' },
      requestSubject: { selector: '#subject', type: 'input' },
      requestDescription: { selector: '#description', type: 'textarea' },
      dateRange: { selector: '#dateRange', type: 'input' },
    },
    submitButton: 'button[type="submit"]',
    notes: 'ECCC ATI request form',
  },

  // Generic template for discovering forms
  'discover': {
    name: 'Discovery Mode',
    url: '',
    fields: {},
    submitButton: '',
    notes: 'Use this to discover form fields on a new department website',
  },
};

// Helper to get department list for UI
export function getDepartmentList() {
  return Object.entries(DEPARTMENT_TEMPLATES).map(([key, config]) => ({
    id: key,
    name: config.name,
    url: config.url,
    notes: config.notes,
  }));
}

// Helper to validate if a template has required fields
export function validateTemplate(templateId: string): boolean {
  const template = DEPARTMENT_TEMPLATES[templateId as keyof typeof DEPARTMENT_TEMPLATES];
  if (!template) return false;
  
  const requiredFields = ['firstName', 'lastName', 'email', 'subject', 'description'];
  const templateFields = Object.keys(template.fields);
  
  // Check if template has at least name and email fields
  return (
    (templateFields.includes('firstName') && templateFields.includes('lastName')) ||
    templateFields.includes('fullName') ||
    templateFields.includes('name')
  ) && (
    templateFields.includes('email') ||
    templateFields.includes('emailAddress')
  );
}
