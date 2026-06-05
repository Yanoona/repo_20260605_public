import { z } from 'zod'

export const EntityStatusSchema = z.enum([
  'draft',
  'pending_review',
  'pending_supplement',
  'confirmed',
  'archived',
  'rejected',
])

export const VolunteerStatusSchema = z.enum(['active', 'inactive', 'suspended', 'pending'])

export const ActivityStatusSchema = z.enum([
  'planning',
  'recruiting',
  'ongoing',
  'completed',
  'cancelled',
])

export const CheckinStatusSchema = z.enum([
  'checked_in',
  'checked_out',
  'absent',
  'late',
  'early_leave',
])

export const SkillLevelSchema = z.enum(['beginner', 'intermediate', 'advanced', 'expert'])

export const PositionPrioritySchema = z.enum(['low', 'medium', 'high', 'critical'])

export const BaseEntitySchema = z.object({
  id: z.string().min(1),
  code: z.string().min(1),
  name: z.string().min(1),
  status: EntityStatusSchema,
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  createdBy: z.string().min(1),
  updatedBy: z.string().min(1),
  remark: z.string().optional(),
  batchId: z.string().optional(),
  version: z.number().int().min(1),
})

export const VolunteerSchema = BaseEntitySchema.extend({
  volunteerNo: z.string().min(1),
  realName: z.string().min(1),
  phone: z.string().regex(/^1[3-9]\d{9}$/),
  email: z.string().email().optional(),
  idCard: z.string().length(18).optional(),
  gender: z.enum(['male', 'female']),
  birthDate: z.string().optional(),
  avatar: z.string().optional(),
  volunteerStatus: VolunteerStatusSchema,
  skillIds: z.array(z.string()),
  activityCount: z.number().int().min(0),
  totalServiceHours: z.number().min(0),
  attendanceRate: z.number().min(0).max(1),
  organization: z.string().min(1),
  emergencyContact: z.string().optional(),
  emergencyPhone: z.string().optional(),
  address: z.string().optional(),
  joinDate: z.string(),
  lastActivityDate: z.string().optional(),
  tags: z.array(z.string()),
})

export const SkillTagSchema = BaseEntitySchema.extend({
  skillCode: z.string().min(1),
  skillName: z.string().min(1),
  category: z.string().min(1),
  description: z.string().optional(),
  level: SkillLevelSchema,
  requiredPositions: z.array(z.string()),
  volunteerCount: z.number().int().min(0),
  isActive: z.boolean(),
  parentSkillId: z.string().optional(),
  childrenSkillIds: z.array(z.string()),
})

export const ActivityPositionSchema = BaseEntitySchema.extend({
  positionCode: z.string().min(1),
  positionName: z.string().min(1),
  activityId: z.string().min(1),
  activityName: z.string().min(1),
  description: z.string().optional(),
  requiredSkillIds: z.array(z.string()),
  preferredSkillIds: z.array(z.string()),
  requiredCount: z.number().int().min(1),
  assignedCount: z.number().int().min(0),
  pendingCount: z.number().int().min(0),
  substituteCount: z.number().int().min(0),
  priority: PositionPrioritySchema,
  startTime: z.string().datetime(),
  endTime: z.string().datetime(),
  location: z.string().min(1),
  responsiblePerson: z.string().min(1),
  responsiblePersonId: z.string().min(1),
  minServiceHours: z.number().positive().optional(),
  maxServiceHours: z.number().positive().optional(),
  allowSubstitute: z.boolean(),
  status: ActivityStatusSchema,
  matchRate: z.number().min(0).max(1),
  urgencyLevel: z.number().min(0),
})

export const CheckinRecordSchema = BaseEntitySchema.extend({
  recordNo: z.string().min(1),
  volunteerId: z.string().min(1),
  volunteerName: z.string().min(1),
  volunteerNo: z.string().min(1),
  positionId: z.string().min(1),
  positionName: z.string().min(1),
  activityId: z.string().min(1),
  activityName: z.string().min(1),
  checkinTime: z.string().datetime().optional(),
  checkoutTime: z.string().datetime().optional(),
  actualServiceHours: z.number().min(0),
  expectedServiceHours: z.number().min(0),
  checkinStatus: CheckinStatusSchema,
  checkinLocation: z.string().optional(),
  checkoutLocation: z.string().optional(),
  checkinPhoto: z.string().optional(),
  checkoutPhoto: z.string().optional(),
  proofId: z.string().optional(),
  isLate: z.boolean(),
  isEarlyLeave: z.boolean(),
  lateMinutes: z.number().int().min(0),
  earlyLeaveMinutes: z.number().int().min(0),
  reviewer: z.string().optional(),
  reviewTime: z.string().datetime().optional(),
  reviewRemark: z.string().optional(),
})

export const ServiceProofSchema = BaseEntitySchema.extend({
  proofNo: z.string().min(1),
  volunteerId: z.string().min(1),
  volunteerName: z.string().min(1),
  volunteerNo: z.string().min(1),
  activityId: z.string().min(1),
  activityName: z.string().min(1),
  positionId: z.string().min(1),
  positionName: z.string().min(1),
  serviceHours: z.number().min(0),
  serviceDate: z.string(),
  startTime: z.string(),
  endTime: z.string(),
  proofType: z.enum(['auto', 'manual']),
  proofSource: z.array(z.string()),
  isVerified: z.boolean(),
  verifier: z.string().optional(),
  verifyTime: z.string().datetime().optional(),
  disputeStatus: z.enum(['none', 'disputed', 'resolved']),
  disputeReason: z.string().optional(),
  disputeResolveRemark: z.string().optional(),
})

export const SubstituteQueueSchema = BaseEntitySchema.extend({
  queueNo: z.string().min(1),
  volunteerId: z.string().min(1),
  volunteerName: z.string().min(1),
  volunteerNo: z.string().min(1),
  positionId: z.string().min(1),
  positionName: z.string().min(1),
  activityId: z.string().min(1),
  activityName: z.string().min(1),
  priority: z.number().int().min(1),
  reason: z.string().min(1),
  expectedStartTime: z.string().datetime(),
  expectedEndTime: z.string().datetime(),
  isNotified: z.boolean(),
  notifyTime: z.string().datetime().optional(),
  isActive: z.boolean(),
  matchedPositionId: z.string().optional(),
  matchedTime: z.string().datetime().optional(),
  expireTime: z.string().datetime(),
})

export const ExceptionEventSchema = BaseEntitySchema.extend({
  eventNo: z.string().min(1),
  eventType: z.enum([
    'skill_mismatch',
    'attendance_anomaly',
    'proof_dispute',
    'position_shortage',
    'substitute_fail',
  ]),
  severity: z.enum(['low', 'medium', 'high', 'critical']),
  entityType: z.string().min(1),
  entityId: z.string().min(1),
  entityCode: z.string().min(1),
  triggerField: z.string().min(1),
  triggerValue: z.string(),
  threshold: z.string(),
  description: z.string().min(1),
  impact: z.string().min(1),
  suggestedActions: z.array(z.string()),
  assignedTo: z.string().optional(),
  assignedTime: z.string().datetime().optional(),
  deadline: z.string().datetime().optional(),
  resolvedTime: z.string().datetime().optional(),
  resolvedBy: z.string().optional(),
  resolution: z.string().optional(),
  relatedExceptionIds: z.array(z.string()),
})

export const ImportPreviewSchema = z.object({
  id: z.string().min(1),
  fileName: z.string().min(1),
  fileType: z.enum(['csv', 'json', 'xlsx']),
  entityType: z.string().min(1),
  totalRows: z.number().int().min(0),
  validRows: z.number().int().min(0),
  invalidRows: z.number().int().min(0),
  fieldMappings: z.array(
    z.object({
      sourceField: z.string(),
      targetField: z.string(),
      transform: z.string().optional(),
      isRequired: z.boolean(),
      isValid: z.boolean(),
    })
  ),
  previewData: z.array(z.record(z.unknown())),
  errors: z.array(
    z.object({
      row: z.number().int(),
      field: z.string(),
      value: z.unknown(),
      message: z.string(),
      code: z.string(),
    })
  ),
  warnings: z.array(
    z.object({
      row: z.number().int(),
      field: z.string(),
      value: z.unknown(),
      message: z.string(),
    })
  ),
  importTime: z.string().datetime(),
})

export function validateEntity<T>(
  schema: z.ZodSchema<T>,
  data: unknown
): { success: boolean; data?: T; errors?: z.ZodError } {
  const result = schema.safeParse(data)
  if (result.success) {
    return { success: true, data: result.data }
  }
  return { success: false, errors: result.error }
}

export function getValidationErrors(error: z.ZodError): Record<string, string[]> {
  const errors: Record<string, string[]> = {}
  for (const issue of error.issues) {
    const path = issue.path.join('.')
    if (!errors[path]) {
      errors[path] = []
    }
    errors[path].push(issue.message)
  }
  return errors
}
