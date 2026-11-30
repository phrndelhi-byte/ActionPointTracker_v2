import { User, Cluster, Creche, Visit, ActionPoint, AppConfig } from '../types';

export const INITIAL_USERS: User[] = [
  {
    user_id: 'usr_admin',
    name: 'National Program Director (PHRN)',
    username: 'admin',
    role: 'Administrator',
    cluster_assignments: 'All',
    active_status: true,
    email: 'phrn.delhi@gmail.com',
    auth_identifier: 'admin_auth_01'
  },
  {
    user_id: 'usr_coord1',
    name: 'Debabrata Mohapatra (Cluster Coordinator)',
    username: 'coord1',
    role: 'Cluster Coordinator',
    cluster_assignments: 'Rayagada, Koraput',
    active_status: true,
    email: 'debabrata.coord@phrn.org',
    auth_identifier: 'coord1_auth_01'
  },
  {
    user_id: 'usr_coord2',
    name: 'Sasmita Jena (Cluster Coordinator)',
    username: 'coord2',
    role: 'Cluster Coordinator',
    cluster_assignments: 'Keonjhar, Mayurbhanj',
    active_status: true,
    email: 'sasmita.coord@phrn.org',
    auth_identifier: 'coord2_auth_01'
  },
  {
    user_id: 'usr_sup1',
    name: 'Tulasi Sabar (Crèche Supervisor)',
    username: 'sup1',
    role: 'Crèche Supervisor',
    cluster_assignments: 'Rayagada',
    supervisor_assignments: 'Rayagada Central & Bissam Cuttack',
    active_status: true,
    email: 'tulasi.sup@phrn.org',
    auth_identifier: 'sup1_auth_01'
  },
  {
    user_id: 'usr_sup2',
    name: 'Damayanti Nayak (Crèche Supervisor)',
    username: 'sup2',
    role: 'Crèche Supervisor',
    cluster_assignments: 'Koraput',
    supervisor_assignments: 'Laxmipur Block',
    active_status: true,
    email: 'damayanti.sup@phrn.org',
    auth_identifier: 'sup2_auth_01'
  },
  {
    user_id: 'usr_other1',
    name: 'Dr. Ramesh Chandra (State Mentor)',
    username: 'mentor1',
    role: 'Other Supervisory Team Member',
    cluster_assignments: 'Rayagada, Koraput',
    active_status: true,
    email: 'ramesh.mentor@phrn.org',
    auth_identifier: 'other1_auth_01',
    can_approve: true
  }
];

export const INITIAL_CLUSTERS: Cluster[] = [
  { cluster_id: 'cls_01', cluster_name: 'Rayagada', district: 'Rayagada', state: 'Odisha' },
  { cluster_id: 'cls_02', cluster_name: 'Koraput', district: 'Koraput', state: 'Odisha' },
  { cluster_id: 'cls_03', cluster_name: 'Keonjhar', district: 'Keonjhar', state: 'Odisha' },
  { cluster_id: 'cls_04', cluster_name: 'Mayurbhanj', district: 'Mayurbhanj', state: 'Odisha' },
  { cluster_id: 'cls_05', cluster_name: 'Gajapati', district: 'Gajapati', state: 'Odisha' }
];

export const INITIAL_CRECHES: Creche[] = [
  {
    creche_id: 'CR-REG-01',
    creche_name: 'Dangadiha Community Crèche',
    cluster_id: 'cls_01',
    cluster_name: 'Rayagada',
    supervisor_id: 'usr_sup1',
    supervisor_name: 'Tulasi Sabar',
    latitude: 19.1738,
    longitude: 83.4165,
    active_status: true
  },
  {
    creche_id: 'CR-REG-02',
    creche_name: 'Kurli Village Crèche',
    cluster_id: 'cls_01',
    cluster_name: 'Rayagada',
    supervisor_id: 'usr_sup1',
    supervisor_name: 'Tulasi Sabar',
    latitude: 19.2451,
    longitude: 83.3892,
    active_status: true
  },
  {
    creche_id: 'CR-REG-03',
    creche_name: 'Bissam Cuttack Tribal Crèche',
    cluster_id: 'cls_01',
    cluster_name: 'Rayagada',
    supervisor_id: 'usr_sup1',
    supervisor_name: 'Tulasi Sabar',
    latitude: 19.3421,
    longitude: 83.5120,
    active_status: true
  },
  {
    creche_id: 'CR-KPT-01',
    creche_name: 'Laxmipur Model Crèche',
    cluster_id: 'cls_02',
    cluster_name: 'Koraput',
    supervisor_id: 'usr_sup2',
    supervisor_name: 'Damayanti Nayak',
    latitude: 18.9954,
    longitude: 83.0234,
    active_status: true
  },
  {
    creche_id: 'CR-KPT-02',
    creche_name: 'Padua Hillside Crèche',
    cluster_id: 'cls_02',
    cluster_name: 'Koraput',
    supervisor_id: 'usr_sup2',
    supervisor_name: 'Damayanti Nayak',
    latitude: 18.8210,
    longitude: 82.7145,
    active_status: true
  },
  {
    creche_id: 'CR-KJR-01',
    creche_name: 'Champua Forest Block Crèche',
    cluster_id: 'cls_03',
    cluster_name: 'Keonjhar',
    supervisor_id: 'usr_sup3',
    supervisor_name: 'Sasmita Jena',
    latitude: 22.0621,
    longitude: 85.6698,
    active_status: true
  },
  {
    creche_id: 'CR-MBJ-01',
    creche_name: 'Baripada Sadar Crèche',
    cluster_id: 'cls_04',
    cluster_name: 'Mayurbhanj',
    supervisor_id: 'usr_sup3',
    supervisor_name: 'Sasmita Jena',
    latitude: 21.9333,
    longitude: 86.7500,
    active_status: true
  }
];

export const INITIAL_VISITS: Visit[] = [
  {
    visit_id: 'VST-2026-001',
    creche_id: 'CR-REG-01',
    creche_name: 'Dangadiha Community Crèche',
    cluster_id: 'cls_01',
    cluster_name: 'Rayagada',
    visit_date: '2026-10-15',
    visiting_user_id: 'usr_sup1',
    visiting_user_name: 'Tulasi Sabar',
    observations: 'Good attendance of 18 children. Nutrition stock verified and weighing scale functioning well. Minor roof leakage near storage corner.',
    created_at: '2026-10-15T10:30:00Z',
    server_receipt_time: '2026-10-15T10:31:05Z',
    is_synced: true
  },
  {
    visit_id: 'VST-2026-002',
    creche_id: 'CR-REG-02',
    creche_name: 'Kurli Village Crèche',
    cluster_id: 'cls_01',
    cluster_name: 'Rayagada',
    visit_date: '2026-11-02',
    visiting_user_id: 'usr_other1',
    visiting_user_name: 'Dr. Ramesh Chandra',
    observations: 'Conducted growth monitoring session. 3 children identified in Moderate Acute Malnutrition (MAM) and referred to NRC.',
    created_at: '2026-11-02T11:00:00Z',
    server_receipt_time: '2026-11-02T11:02:10Z',
    is_synced: true
  },
  {
    visit_id: 'VST-2026-003',
    creche_id: 'CR-KPT-01',
    creche_name: 'Laxmipur Model Crèche',
    cluster_id: 'cls_02',
    cluster_name: 'Koraput',
    visit_date: '2026-09-20',
    visiting_user_id: 'usr_sup2',
    visiting_user_name: 'Damayanti Nayak',
    observations: 'Drinking water purifier filter cartridge needs immediate replacement. Caregivers conducting hygiene rhymes enthusiastically.',
    created_at: '2026-09-20T09:15:00Z',
    server_receipt_time: '2026-09-20T09:16:00Z',
    is_synced: true
  }
];

export const INITIAL_ACTION_POINTS: ActionPoint[] = [
  {
    action_point_id: 'AP-2026-001',
    creche_id: 'CR-REG-01',
    creche_name: 'Dangadiha Community Crèche',
    cluster_id: 'cls_01',
    visit_id: 'VST-2026-001',
    visit_date: '2026-10-15',
    description: 'Repair roof leakage near the ration storage corner before monsoon escalation.',
    created_by_id: 'usr_sup1',
    created_by_name: 'Tulasi Sabar',
    created_at: '2026-10-15T10:35:00Z',
    status: 'RESOLVED',
    resolved_at: '2026-10-20T14:20:00Z',
    resolved_by_id: 'usr_sup1',
    resolved_by_name: 'Tulasi Sabar',
    review_remarks: [
      {
        id: 'rmk_01',
        remark: 'Waterproofing sheet installed by village committee.',
        author_id: 'usr_sup1',
        author_name: 'Tulasi Sabar',
        timestamp: '2026-10-20T14:20:00Z',
        type: 'COMMENT'
      }
    ],
    audit_trail: [
      { id: 'aud_1', timestamp: '2026-10-15T10:35:00Z', user_id: 'usr_sup1', user_name: 'Tulasi Sabar', action: 'Created Action Point' },
      { id: 'aud_2', timestamp: '2026-10-20T14:20:00Z', user_id: 'usr_sup1', user_name: 'Tulasi Sabar', action: 'Marked RESOLVED' }
    ],
    updated_at: '2026-10-20T14:20:00Z',
    is_synced: true
  },
  {
    action_point_id: 'AP-2026-002',
    creche_id: 'CR-REG-02',
    creche_name: 'Kurli Village Crèche',
    cluster_id: 'cls_01',
    visit_id: 'VST-2026-002',
    visit_date: '2026-11-02',
    description: 'Coordinate with ASHA worker for weekly follow-up of 3 MAM children identified during monitoring.',
    created_by_id: 'usr_other1',
    created_by_name: 'Dr. Ramesh Chandra',
    created_at: '2026-11-02T11:10:00Z',
    status: 'APPROVED',
    resolved_at: '2026-11-05T09:00:00Z',
    resolved_by_id: 'usr_sup1',
    resolved_by_name: 'Tulasi Sabar',
    approved_at: '2026-11-06T10:00:00Z',
    approved_by_id: 'usr_coord1',
    approved_by_name: 'Debabrata Mohapatra',
    review_remarks: [
      {
        id: 'rmk_02',
        remark: 'ASHA visited on Nov 4th. Extra egg and Ragi ladoo added to diet.',
        author_id: 'usr_sup1',
        author_name: 'Tulasi Sabar',
        timestamp: '2026-11-05T09:00:00Z',
        type: 'COMMENT'
      },
      {
        id: 'rmk_03',
        remark: 'Approved. Excellent proactive coordination.',
        author_id: 'usr_coord1',
        author_name: 'Debabrata Mohapatra',
        timestamp: '2026-11-06T10:00:00Z',
        type: 'APPROVAL'
      }
    ],
    audit_trail: [
      { id: 'aud_3', timestamp: '2026-11-02T11:10:00Z', user_id: 'usr_other1', user_name: 'Dr. Ramesh Chandra', action: 'Created Action Point' },
      { id: 'aud_4', timestamp: '2026-11-05T09:00:00Z', user_id: 'usr_sup1', user_name: 'Tulasi Sabar', action: 'Marked RESOLVED' },
      { id: 'aud_5', timestamp: '2026-11-06T10:00:00Z', user_id: 'usr_coord1', user_name: 'Debabrata Mohapatra', action: 'Approved' }
    ],
    updated_at: '2026-11-06T10:00:00Z',
    is_synced: true
  },
  {
    action_point_id: 'AP-2026-003',
    creche_id: 'CR-KPT-01',
    creche_name: 'Laxmipur Model Crèche',
    cluster_id: 'cls_02',
    visit_id: 'VST-2026-003',
    visit_date: '2026-09-20',
    description: 'Replace RO/sediment filter cartridge for safe drinking water supply.',
    created_by_id: 'usr_sup2',
    created_by_name: 'Damayanti Nayak',
    created_at: '2026-09-20T09:20:00Z',
    status: 'OPEN',
    review_remarks: [],
    audit_trail: [
      { id: 'aud_6', timestamp: '2026-09-20T09:20:00Z', user_id: 'usr_sup2', user_name: 'Damayanti Nayak', action: 'Created Action Point' }
    ],
    updated_at: '2026-09-20T09:20:00Z',
    is_synced: true
  },
  {
    action_point_id: 'AP-2026-004',
    creche_id: 'CR-REG-03',
    creche_name: 'Bissam Cuttack Tribal Crèche',
    cluster_id: 'cls_01',
    visit_id: 'VST-2026-001',
    visit_date: '2026-10-15',
    description: 'Procure 5 new educational wooden toys and picture charts for toddlers.',
    created_by_id: 'usr_sup1',
    created_by_name: 'Tulasi Sabar',
    created_at: '2026-10-15T11:00:00Z',
    status: 'REOPENED',
    resolved_at: '2026-10-25T15:00:00Z',
    resolved_by_id: 'usr_sup1',
    resolved_by_name: 'Tulasi Sabar',
    review_remarks: [
      {
        id: 'rmk_04',
        remark: 'Purchased plastic toys instead of approved wooden Montessori toys. Please replace with safe wooden items.',
        author_id: 'usr_coord1',
        author_name: 'Debabrata Mohapatra',
        timestamp: '2026-10-28T11:00:00Z',
        type: 'RETURN_WITH_REMARK'
      }
    ],
    audit_trail: [
      { id: 'aud_7', timestamp: '2026-10-15T11:00:00Z', user_id: 'usr_sup1', user_name: 'Tulasi Sabar', action: 'Created Action Point' },
      { id: 'aud_8', timestamp: '2026-10-25T15:00:00Z', user_id: 'usr_sup1', user_name: 'Tulasi Sabar', action: 'Marked RESOLVED' },
      { id: 'aud_9', timestamp: '2026-10-28T11:00:00Z', user_id: 'usr_coord1', user_name: 'Debabrata Mohapatra', action: 'Returned to REOPENED with remark' }
    ],
    updated_at: '2026-10-28T11:00:00Z',
    is_synced: true
  }
];

export const INITIAL_CONFIG: AppConfig = {
  crecheMasterSheetId: '18VNFBIkskA7FkWpzmNh1gUEb4AAhFU9x',
  hrSheetId: '1ARFT_3JGxeFVTVny10_q6qBtadm4jB8b',
  clusterSheetId: '18VNFBIkskA7FkWpzmNh1gUEb4AAhFU9x',
  driveFolderId: '1PHRN_Odisha_Creche_Backups_Folder_XYZ',
  syncIntervalMinutes: 15
};
