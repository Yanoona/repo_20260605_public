export type EntityStatus = 'draft' | 'pending_review' | 'pending_supplement' | 'confirmed' | 'archived' | 'rejected'

export type VolunteerStatus = 'active' | 'inactive' | 'suspended' | 'pending'

export type ActivityStatus = 'planning' | 'recruiting' | 'ongoing' | 'completed' | 'cancelled'

export type CheckinStatus = 'checked_in' | 'checked_out' | 'absent' | 'late' | 'early_leave'

export type SkillLevel = 'beginner' | 'intermediate' | 'advanced' | 'expert'

export type PositionPriority = 'low' | 'medium' | 'high' | 'critical'

export interface BaseEntity {
  id: string
  code: string
  name: string
  status: EntityStatus
  createdAt: string
  updatedAt: string
  createdBy: string
  updatedBy: string
  remark?: string
  batchId?: string
  version: number
}

export interface Volunteer extends BaseEntity {
  volunteerNo: string
  realName: string
  phone: string
  email?: string
  idCard?: string
  gender: 'male' | 'female'
  birthDate?: string
  avatar?: string
  volunteerStatus: VolunteerStatus
  skillIds: string[]
  activityCount: number
  totalServiceHours: number
  attendanceRate: number
  organization: string
  emergencyContact?: string
  emergencyPhone?: string
  address?: string
  joinDate: string
  lastActivityDate?: string
  tags: string[]
}

export interface SkillTag extends BaseEntity {
  skillCode: string
  skillName: string
  category: string
  description?: string
  level: SkillLevel
  requiredPositions: string[]
  volunteerCount: number
  isActive: boolean
  parentSkillId?: string
  childrenSkillIds: string[]
  validationRules?: SkillValidationRule[]
}

export interface SkillValidationRule {
  field: string
  operator: 'eq' | 'ne' | 'gt' | 'gte' | 'lt' | 'lte' | 'contains'
  value: string | number
  message: string
}

export interface ActivityPosition extends Omit<BaseEntity, 'status'> {
  positionCode: string
  positionName: string
  activityId: string
  activityName: string
  description?: string
  requiredSkillIds: string[]
  preferredSkillIds: string[]
  requiredCount: number
  assignedCount: number
  pendingCount: number
  substituteCount: number
  priority: PositionPriority
  startTime: string
  endTime: string
  location: string
  responsiblePerson: string
  responsiblePersonId: string
  minServiceHours?: number
  maxServiceHours?: number
  allowSubstitute: boolean
  status: ActivityStatus
  matchRate: number
  urgencyLevel: number
}

export interface CheckinRecord extends BaseEntity {
  recordNo: string
  volunteerId: string
  volunteerName: string
  volunteerNo: string
  positionId: string
  positionName: string
  activityId: string
  activityName: string
  checkinTime?: string
  checkoutTime?: string
  actualServiceHours: number
  expectedServiceHours: number
  checkinStatus: CheckinStatus
  checkinLocation?: string
  checkoutLocation?: string
  checkinPhoto?: string
  checkoutPhoto?: string
  proofId?: string
  isLate: boolean
  isEarlyLeave: boolean
  lateMinutes: number
  earlyLeaveMinutes: number
  reviewer?: string
  reviewTime?: string
  reviewRemark?: string
}

export interface ServiceProof extends BaseEntity {
  proofNo: string
  volunteerId: string
  volunteerName: string
  volunteerNo: string
  activityId: string
  activityName: string
  positionId: string
  positionName: string
  serviceHours: number
  serviceDate: string
  startTime: string
  endTime: string
  proofType: 'auto' | 'manual'
  proofSource: string[]
  isVerified: boolean
  verifier?: string
  verifyTime?: string
  disputeStatus: 'none' | 'disputed' | 'resolved'
  disputeReason?: string
  disputeResolveRemark?: string
}

export interface SubstituteQueue extends BaseEntity {
  queueNo: string
  volunteerId: string
  volunteerName: string
  volunteerNo: string
  positionId: string
  positionName: string
  activityId: string
  activityName: string
  priority: number
  reason: string
  expectedStartTime: string
  expectedEndTime: string
  isNotified: boolean
  notifyTime?: string
  isActive: boolean
  matchedPositionId?: string
  matchedTime?: string
  expireTime: string
}

export interface ActivityFeedback extends BaseEntity {
  feedbackNo: string
  activityId: string
  activityName: string
  volunteerId: string
  volunteerName: string
  positionId: string
  positionName: string
  rating: number
  skillMatchScore: number
  workloadScore: number
  organizationScore: number
  comment?: string
  suggestions?: string
  wouldParticipateAgain: boolean
  submitTime: string
  isAnonymous: boolean
}

export interface StatusTransition extends BaseEntity {
  entityType: string
  entityId: string
  entityCode: string
  fromStatus: EntityStatus
  toStatus: EntityStatus
  transitionType: 'approve' | 'reject' | 'archive' | 'restore' | 'submit' | 'supplement'
  operator: string
  operatorId: string
  operateTime: string
  reason?: string
  attachments?: string[]
  relatedTransitions: string[]
}

export interface RuleConfig extends BaseEntity {
  ruleCode: string
  ruleName: string
  ruleType: 'matching' | 'substitute' | 'validation' | 'notification' | 'calculation'
  description: string
  conditions: RuleCondition[]
  actions: RuleAction[]
  isActive: boolean
  priority: number
  applyScope: string[]
  effectiveStartTime: string
  effectiveEndTime?: string
  lastExecuteTime?: string
  executeCount: number
}

export interface RuleCondition {
  field: string
  operator: 'eq' | 'ne' | 'gt' | 'gte' | 'lt' | 'lte' | 'contains' | 'in' | 'between'
  value: string | number | string[] | number[]
  logicOperator?: 'and' | 'or'
}

export interface RuleAction {
  type: 'set_field' | 'send_notification' | 'create_record' | 'update_status' | 'calculate'
  target: string
  params: Record<string, unknown>
}

export interface ExceptionEvent extends BaseEntity {
  eventNo: string
  eventType: 'skill_mismatch' | 'attendance_anomaly' | 'proof_dispute' | 'position_shortage' | 'substitute_fail'
  severity: 'low' | 'medium' | 'high' | 'critical'
  entityType: string
  entityId: string
  entityCode: string
  triggerField: string
  triggerValue: string
  threshold: string
  description: string
  impact: string
  suggestedActions: string[]
  assignedTo?: string
  assignedTime?: string
  deadline?: string
  resolvedTime?: string
  resolvedBy?: string
  resolution?: string
  relatedExceptionIds: string[]
}

export interface MatchingSuggestion {
  volunteerId: string
  volunteerName: string
  volunteerNo: string
  positionId: string
  positionName: string
  skillMatchScore: number
  attendanceScore: number
  urgencyScore: number
  substituteScore: number
  totalScore: number
  matchReasons: string[]
  riskFactors: string[]
  recommendedPriority: number
}

export interface ImportPreview {
  id: string
  fileName: string
  fileType: 'csv' | 'json' | 'xlsx'
  entityType: string
  totalRows: number
  validRows: number
  invalidRows: number
  fieldMappings: FieldMapping[]
  previewData: Record<string, unknown>[]
  errors: ImportError[]
  warnings: ImportWarning[]
  importTime: string
}

export interface FieldMapping {
  sourceField: string
  targetField: string
  transform?: string
  isRequired: boolean
  isValid: boolean
}

export interface ImportError {
  row: number
  field: string
  value: unknown
  message: string
  code: string
}

export interface ImportWarning {
  row: number
  field: string
  value: unknown
  message: string
}

export interface MetricCard {
  title: string
  value: number | string
  unit?: string
  trend?: 'up' | 'down' | 'stable'
  trendValue?: number
  icon?: string
  color?: string
  description?: string
}

export interface FilterCondition {
  field: string
  operator: string
  value: unknown
  logicOperator?: 'and' | 'or'
}

export interface SortCondition {
  field: string
  order: 'asc' | 'desc'
}

export interface Pagination {
  page: number
  pageSize: number
  total: number
}

export interface ListQuery {
  filters?: FilterCondition[]
  sorts?: SortCondition[]
  pagination?: Pagination
  keyword?: string
}

export interface ListResult<T> {
  data: T[]
  total: number
  page: number
  pageSize: number
}

export interface RecentOperation {
  id: string
  type: string
  entityType: string
  entityId: string
  entityName: string
  operation: string
  operator: string
  operateTime: string
  detail?: string
}

export interface DraftData {
  id: string
  entityType: string
  data: Record<string, unknown>
  createdAt: string
  updatedAt: string
}

export interface BatchSelection {
  entityType: string
  selectedIds: string[]
  selectAll: boolean
  excludeIds: string[]
  totalCount: number
}

export interface ChartData {
  labels: string[]
  datasets: ChartDataset[]
}

export interface ChartDataset {
  label: string
  data: number[]
  backgroundColor?: string | string[]
  borderColor?: string | string[]
  borderWidth?: number
}

export interface TimelineEvent {
  id: string
  type: 'create' | 'update' | 'status_change' | 'checkin' | 'checkout' | 'assign' | 'review' | 'comment'
  title: string
  description: string
  operator: string
  operateTime: string
  icon?: string
  color?: string
  attachments?: string[]
  extra?: Record<string, unknown>
}
