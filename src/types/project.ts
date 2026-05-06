export type ProjectStatus = 'in progress' | 'completed' | 'on hold' | 'cancelled';

export interface ProjectManager {
  id: number;
  name: string;
  profilePic: string;
  role: string;
  email?: string;
  mobile?: string;
}

export interface AssigneeEmployee {
  id: number;
  name: string;
  role: string;
  employeeNo: string;
  profilePic: string;
  email: string;
  mobile: string;
  type: string;
  status: string;
  greathrId: number;
  roleId: number;
  reportingManager: number;
  dateOfBirth: string;
  gender: string;
  dateOfJoin: string;
  probationPeriod: number;
  confirmationDate: string;
  personalEmail: string;
  personalMobile: string;
  address1: string;
  address2: string;
  city: string;
  state: string;
  country: string;
  digitalSignature: string;
  payScale: string;
  token: string;
}

export interface ProjectAssignee {
  project_id: number;
  employee_id: number;
  employee: AssigneeEmployee;
}

export interface Project {
  id: number;
  projectTitle: string;
  projectImage: string;
  projectShortWord: string;
  industryType: string;
  priority: string;
  status: ProjectStatus;
  address: string;
  projectDescription: string;
  companyId: string;
  currencyId: number;
  customerId: number;
  contractAmount: number;
  indianBudget: number;
  visibilityPercentage: number;
  visibileAmount: number;
  projectProgress: number;
  advanceAmount: number;
  deductionPercentage: number;
  projectManager: ProjectManager[];
  projectAssignees: ProjectAssignee[];
  startDate: string;
  endDate: string;
  customer?: {
    orgName: string;
  };
  currency?: {
    currencyCode: string;
    currencyName?: string;
    conversionRate?: string;
  };
}