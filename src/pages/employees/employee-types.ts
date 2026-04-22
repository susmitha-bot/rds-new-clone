export interface Employee {
  id: number;
  type: "permanent" | "temporary";
  employeeNo?: string;
  profilePic?: string;
  greathrId?: number;
  name: string;
  password?: string;
  role?: string;
  roleId: number;
  reportingManager?: number;
  dateOfBirth: string;
  gender: "male" | "female" | "others";
  status: "confirmed" | "consultant" | "probation";
  dateOfJoin: string;
  probationPeriod?: number;
  confirmationDate?: string;
  email: string;
  mobile: string;
  personalEmail?: string;
  personalMobile?: string;
  address1?: string;
  address2?: string;
  city?: string;
  state?: string;
  country?: string;
  digitalSignature?: string;
  payScale?: string;
}

export interface EmployeeResponse {
  message?: string;
  employees?: Employee[];
  data?: Employee;
  limit?: number;
  page?: number;
  total_employees?: number;
  total_pages?: number;
}
