export type UserRole = 
  | 'Administrator' 
  | 'Cluster Coordinator' 
  | 'Crèche Supervisor' 
  | 'Other Supervisory Team Member';

export interface User {
  user_id: string;
  name: string;
  username: string;
  role: UserRole;
  cluster_assignments: string; // e.g. "Rayagada, Koraput" or "All"
  supervisor_assignments?: string;
  active_status: boolean;
  email: string;
  auth_identifier: string;
  can_approve?: boolean; // explicit approval permission for other supervisory team members
}

export interface Cluster {
  cluster_id: string;
  cluster_name: string;
  district: string;
  state: string;
}

export interface Creche {
  creche_id: string;
  creche_name: string;
  cluster_id: string;
  cluster_name: string;
  supervisor_id: string;
  supervisor_name: string;
  latitude: number | null;
  longitude: number | null;
  active_status: boolean;
}

export type ActionPointStatus = 'OPEN' | 'RESOLVED' | 'APPROVED' | 'REOPENED';

export interface ReviewRemark {
  id: string;
  remark: string;
  author_id: string;
  author_name: string;
  timestamp: string;
  type: 'COMMENT' | 'RETURN_WITH_REMARK' | 'APPROVAL';
}

export interface AuditEvent {
  id: string;
  timestamp: string;
  user_id: string;
  user_name: string;
  action: string;
  remark?: string;
}

export interface ActionPoint {
  action_point_id: string;
  creche_id: string;
  creche_name: string;
  cluster_id: string;
  visit_id: string;
  visit_date: string;
  description: string;
  created_by_id: string;
  created_by_name: string;
  created_at: string;
  status: ActionPointStatus;
  resolved_at?: string;
  resolved_by_id?: string;
  resolved_by_name?: string;
  approved_at?: string;
  approved_by_id?: string;
  approved_by_name?: string;
  review_remarks: ReviewRemark[];
  audit_trail: AuditEvent[];
  updated_at: string;
  is_synced: boolean;
}

export interface Visit {
  visit_id: string;
  creche_id: string;
  creche_name: string;
  cluster_id: string;
  cluster_name: string;
  visit_date: string;
  visiting_user_id: string;
  visiting_user_name: string;
  observations: string;
  created_at: string;
  server_receipt_time: string;
  is_synced: boolean;
}

export interface SyncOperation {
  id: string;
  type: 'CREATE_VISIT' | 'UPDATE_ACTION_POINT' | 'ADD_REMARK' | 'RESOLVE_ACTION' | 'APPROVE_ACTION';
  payload: any;
  timestamp: string;
  status: 'PENDING' | 'SYNCED' | 'CONFLICT';
}

export interface AppConfig {
  crecheMasterSheetId: string;
  hrSheetId: string;
  clusterSheetId: string;
  driveFolderId: string;
  syncIntervalMinutes: number;
}
