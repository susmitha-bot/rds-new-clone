export type ProjectStatus = 'In Progress' | 'Completed' | 'Needs Review' | 'On Hold';

export interface TeamMember {
  name: string;
  avatarUrl?: string;
}

export type Assignee =
  | { type: 'user'; name: string; avatarUrl?: string; title: string }
  | { type: 'team'; name: string; members: TeamMember[] };

export interface Project {
  id: string;
  title: string;
  category: string;
  price: number;
  credits: number;
  deliveryDate: string; // Using string for simplicity in dummy data, could be Date object
  assignee: Assignee;
  status: ProjectStatus;
  shortCode: string;
}