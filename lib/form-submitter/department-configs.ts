export interface DepartmentConfig {
  id: string;
  name: string;
  formUrl: string;
  selectors: {
    name?: string;
    email?: string;
    address?: string;
    subject?: string;
    description?: string;
    submit?: string;
  };
  waitForNavigation?: boolean;
  successSelector?: string;
  confirmationNumberSelector?: string;
}

export const departmentConfigs: Record<string, DepartmentConfig> = {
  'justice-canada': {
    id: 'justice-canada',
    name: 'Department of Justice Canada',
    formUrl: 'https://www.justice.gc.ca/eng/atip-aiprp/atip-aiprp.html',
    selectors: {
      name: 'input[name="name"], #name',
      email: 'input[name="email"], #email',
      address: 'textarea[name="address"], #address',
      subject: 'input[name="subject"], #subject',
      description: 'textarea[name="description"], #description',
      submit: 'button[type="submit"], input[type="submit"]',
    },
    waitForNavigation: true,
    successSelector: '.success-message, .confirmation',
    confirmationNumberSelector: '.confirmation-number, #reference-number',
  },
  
  'health-canada': {
    id: 'health-canada',
    name: 'Health Canada',
    formUrl: 'https://www.canada.ca/en/health-canada/corporate/transparency/access-information-privacy.html',
    selectors: {
      name: 'input[name="applicant_name"]',
      email: 'input[name="email"]',
      address: 'textarea[name="mailing_address"]',
      subject: 'input[name="request_subject"]',
      description: 'textarea[name="request_details"]',
      submit: 'button[type="submit"]',
    },
    waitForNavigation: true,
  },
  
  'transport-canada': {
    id: 'transport-canada',
    name: 'Transport Canada',
    formUrl: 'https://tc.canada.ca/en/corporate-services/access-information-privacy',
    selectors: {
      name: '#applicantName',
      email: '#emailAddress',
      subject: '#requestSubject',
      description: '#requestDescription',
      submit: 'button[type="submit"]',
    },
    waitForNavigation: true,
  },
  
  // Add more departments as needed
  'generic': {
    id: 'generic',
    name: 'Generic Government Form',
    formUrl: '',
    selectors: {
      name: 'input[name*="name" i], input[id*="name" i]',
      email: 'input[type="email"], input[name*="email" i]',
      address: 'textarea[name*="address" i], input[name*="address" i]',
      subject: 'input[name*="subject" i], input[name*="topic" i]',
      description: 'textarea[name*="description" i], textarea[name*="request" i], textarea[name*="details" i]',
      submit: 'button[type="submit"], input[type="submit"]',
    },
    waitForNavigation: true,
  },
};
