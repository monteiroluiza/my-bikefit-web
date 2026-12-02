export type Role = 'CLIENT' | 'PROVIDER';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: Role;
}
