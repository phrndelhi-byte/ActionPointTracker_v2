import { User, Cluster, Creche, Visit, ActionPoint, AppConfig, SyncOperation, ActionPointStatus } from '../types';
import { INITIAL_USERS, INITIAL_CLUSTERS, INITIAL_CRECHES, INITIAL_VISITS, INITIAL_ACTION_POINTS, INITIAL_CONFIG } from '../data/seedData';

const STORAGE_KEYS = {
  CURRENT_USER: 'phrn_creche_current_user',
  USERS: 'phrn_creche_users',
  CLUSTERS: 'phrn_creche_clusters',
  CRECHES: 'phrn_creche_creches',
  VISITS: 'phrn_creche_visits',
  ACTION_POINTS: 'phrn_creche_action_points',
  CONFIG: 'phrn_creche_config',
  SYNC_OPS: 'phrn_creche_sync_operations',
  LAST_SYNC: 'phrn_creche_last_sync'
};

export const StorageService = {
  getCurrentUser(): User | null {
    const data = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    return data ? JSON.parse(data) : null;
  },

  setCurrentUser(user: User | null): void {
    if (user) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    }
  },

  getUsers(): User[] {
    const data = localStorage.getItem(STORAGE_KEYS.USERS);
    if (!data) {
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(INITIAL_USERS));
      return INITIAL_USERS;
    }
    return JSON.parse(data);
  },

  saveUsers(users: User[]): void {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  },

  getClusters(): Cluster[] {
    const data = localStorage.getItem(STORAGE_KEYS.CLUSTERS);
    if (!data) {
      localStorage.setItem(STORAGE_KEYS.CLUSTERS, JSON.stringify(INITIAL_CLUSTERS));
      return INITIAL_CLUSTERS;
    }
    return JSON.parse(data);
  },

  getCreches(): Creche[] {
    const data = localStorage.getItem(STORAGE_KEYS.CRECHES);
    if (!data) {
      localStorage.setItem(STORAGE_KEYS.CRECHES, JSON.stringify(INITIAL_CRECHES));
      return INITIAL_CRECHES;
    }
    return JSON.parse(data);
  },

  saveCreches(creches: Creche[]): void {
    localStorage.setItem(STORAGE_KEYS.CRECHES, JSON.stringify(creches));
  },

  getVisits(): Visit[] {
    const data = localStorage.getItem(STORAGE_KEYS.VISITS);
    if (!data) {
      localStorage.setItem(STORAGE_KEYS.VISITS, JSON.stringify(INITIAL_VISITS));
      return INITIAL_VISITS;
    }
    return JSON.parse(data);
  },

  getActionPoints(): ActionPoint[] {
    const data = localStorage.getItem(STORAGE_KEYS.ACTION_POINTS);
    if (!data) {
      localStorage.setItem(STORAGE_KEYS.ACTION_POINTS, JSON.stringify(INITIAL_ACTION_POINTS));
      return INITIAL_ACTION_POINTS;
    }
    return JSON.parse(data);
  },

  getConfig(): AppConfig {
    const data = localStorage.getItem(STORAGE_KEYS.CONFIG);
    if (!data) {
      localStorage.setItem(STORAGE_KEYS.CONFIG, JSON.stringify(INITIAL_CONFIG));
      return INITIAL_CONFIG;
    }
    return JSON.parse(data);
  },

  saveConfig(config: AppConfig): void {
    localStorage.setItem(STORAGE_KEYS.CONFIG, JSON.stringify(config));
  },

  getSyncOperations(): SyncOperation[] {
    const data = localStorage.getItem(STORAGE_KEYS.SYNC_OPS);
    return data ? JSON.parse(data) : [];
  },

  saveSyncOperations(ops: SyncOperation[]): void {
    localStorage.setItem(STORAGE_KEYS.SYNC_OPS, JSON.stringify(ops));
  },

  getLastSyncTime(): string {
    return localStorage.getItem(STORAGE_KEYS.LAST_SYNC) || new Date().toISOString();
  },

  setLastSyncTime(time: string): void {
    localStorage.setItem(STORAGE_KEYS.LAST_SYNC, time);
  },

  // Check if user has access to a specific cluster name
  userHasClusterAccess(user: User | null, clusterName: string): boolean {
    if (!user) return false;
    if (user.role === 'Administrator') return true;
    const assignments = user.cluster_assignments.split(',').map(s => s.trim().toLowerCase());
    if (assignments.includes('all')) return true;
    return assignments.includes(clusterName.toLowerCase());
  },

  // Get accessible creches for current user
  getAccessibleCreches(user: User | null): Creche[] {
    const creches = this.getCreches();
    if (!user) return [];
    if (user.role === 'Administrator') return creches;
    return creches.filter(c => this.userHasClusterAccess(user, c.cluster_name));
  },

  // Add a new visit and its action points
  createVisit(visitData: Omit<Visit, 'visit_id' | 'created_at' | 'server_receipt_time' | 'is_synced'>, actionPointDescriptions: string[]): { visit: Visit; actionPoints: ActionPoint[] } {
    const visits = this.getVisits();
    const actionPoints = this.getActionPoints();
    const now = new Date().toISOString();
    const visitId = `VST-${new Date().getFullYear()}-${String(visits.length + 1).padStart(3, '0')}`;
    
    const newVisit: Visit = {
      ...visitData,
      visit_id: visitId,
      created_at: now,
      server_receipt_time: now,
      is_synced: navigator.onLine
    };

    const newActionPoints: ActionPoint[] = actionPointDescriptions.map((desc, idx) => ({
      action_point_id: `AP-${new Date().getFullYear()}-${String(actionPoints.length + idx + 1).padStart(3, '0')}`,
      creche_id: visitData.creche_id,
      creche_name: visitData.creche_name,
      cluster_id: visitData.cluster_id,
      visit_id: visitId,
      visit_date: visitData.visit_date,
      description: desc,
      created_by_id: visitData.visiting_user_id,
      created_by_name: visitData.visiting_user_name,
      created_at: now,
      status: 'OPEN',
      review_remarks: [],
      audit_trail: [
        {
          id: `aud_${Date.now()}_${idx}`,
          timestamp: now,
          user_id: visitData.visiting_user_id,
          user_name: visitData.visiting_user_name,
          action: 'Created Action Point'
        }
      ],
      updated_at: now,
      is_synced: navigator.onLine
    }));

    visits.unshift(newVisit);
    actionPoints.unshift(...newActionPoints);

    localStorage.setItem(STORAGE_KEYS.VISITS, JSON.stringify(visits));
    localStorage.setItem(STORAGE_KEYS.ACTION_POINTS, JSON.stringify(actionPoints));

    // Queue sync op if offline
    if (!navigator.onLine) {
      const syncOps = this.getSyncOperations();
      syncOps.push({
        id: `sync_${Date.now()}`,
        type: 'CREATE_VISIT',
        payload: { visit: newVisit, actionPoints: newActionPoints },
        timestamp: now,
        status: 'PENDING'
      });
      this.saveSyncOperations(syncOps);
    }

    return { visit: newVisit, actionPoints: newActionPoints };
  },

  // Update action point status & add audit/remark
  updateActionPointStatus(
    actionPointId: string, 
    newStatus: ActionPointStatus, 
    user: User, 
    remarkText?: string,
    remarkType: 'COMMENT' | 'RETURN_WITH_REMARK' | 'APPROVAL' = 'COMMENT'
  ): ActionPoint {
    const actionPoints = this.getActionPoints();
    const now = new Date().toISOString();
    
    const updated = actionPoints.map(ap => {
      if (ap.action_point_id !== actionPointId) return ap;

      const remarks = [...ap.review_remarks];
      if (remarkText) {
        remarks.push({
          id: `rmk_${Date.now()}`,
          remark: remarkText,
          author_id: user.user_id,
          author_name: user.name,
          timestamp: now,
          type: remarkType
        });
      }

      const audit = [...ap.audit_trail];
      let actionName = `Status changed to ${newStatus}`;
      if (newStatus === 'RESOLVED') actionName = 'Marked RESOLVED';
      if (newStatus === 'APPROVED') actionName = 'Approved';
      if (newStatus === 'REOPENED') actionName = 'Returned to REOPENED with remark';

      audit.push({
        id: `aud_${Date.now()}`,
        timestamp: now,
        user_id: user.user_id,
        user_name: user.name,
        action: actionName,
        remark: remarkText
      });

      const updatedAp: ActionPoint = {
        ...ap,
        status: newStatus,
        updated_at: now,
        review_remarks: remarks,
        audit_trail: audit,
        is_synced: navigator.onLine
      };

      if (newStatus === 'RESOLVED') {
        updatedAp.resolved_at = now;
        updatedAp.resolved_by_id = user.user_id;
        updatedAp.resolved_by_name = user.name;
      } else if (newStatus === 'APPROVED') {
        updatedAp.approved_at = now;
        updatedAp.approved_by_id = user.user_id;
        updatedAp.approved_by_name = user.name;
      }

      return updatedAp;
    });

    localStorage.setItem(STORAGE_KEYS.ACTION_POINTS, JSON.stringify(updated));

    if (!navigator.onLine) {
      const syncOps = this.getSyncOperations();
      syncOps.push({
        id: `sync_${Date.now()}`,
        type: 'UPDATE_ACTION_POINT',
        payload: { actionPointId, newStatus, remarkText, user },
        timestamp: now,
        status: 'PENDING'
      });
      this.saveSyncOperations(syncOps);
    }

    return updated.find(ap => ap.action_point_id === actionPointId)!;
  },

  // Add review remark without status change
  addReviewRemark(actionPointId: string, user: User, remarkText: string): ActionPoint {
    const actionPoints = this.getActionPoints();
    const now = new Date().toISOString();

    const updated = actionPoints.map(ap => {
      if (ap.action_point_id !== actionPointId) return ap;

      const remarks = [...ap.review_remarks, {
        id: `rmk_${Date.now()}`,
        remark: remarkText,
        author_id: user.user_id,
        author_name: user.name,
        timestamp: now,
        type: 'COMMENT' as const
      }];

      const audit = [...ap.audit_trail, {
        id: `aud_${Date.now()}`,
        timestamp: now,
        user_id: user.user_id,
        user_name: user.name,
        action: 'Added review remark',
        remark: remarkText
      }];

      return {
        ...ap,
        review_remarks: remarks,
        audit_trail: audit,
        updated_at: now
      };
    });

    localStorage.setItem(STORAGE_KEYS.ACTION_POINTS, JSON.stringify(updated));
    return updated.find(ap => ap.action_point_id === actionPointId)!;
  }
};
