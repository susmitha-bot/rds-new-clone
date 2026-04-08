export type ProjectStatus = 'in progress' | 'completed' | 'on hold' | 'cancelled';

export interface ProjectManager {
  id: number;
  name: string;
  profilePic: string;
  role: string;
  email?: string;
  mobile?: string;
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
  projectManager: ProjectManager[];
  startDate: string;
  endDate: string;
  customer?: {
    orgName: string;
  };
}