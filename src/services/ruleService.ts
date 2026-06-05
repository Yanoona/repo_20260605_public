import type { RuleConfig, RuleCondition, RuleAction } from '@/types'
import { getDB } from './database'
import { v4 as uuidv4 } from 'uuid'
import dayjs from 'dayjs'

export interface RuleExecutionContext {
  entityType: string
  entity: Record<string, unknown>
  relatedEntities?: Record<string, unknown[]>
}

export function evaluateCondition(
  condition: RuleCondition,
  context: RuleExecutionContext
): boolean {
  const value = context.entity[condition.field]

  switch (condition.operator) {
    case 'eq':
      return value === condition.value
    case 'ne':
      return value !== condition.value
    case 'gt':
      return typeof value === 'number' && value > (condition.value as number)
    case 'gte':
      return typeof value === 'number' && value >= (condition.value as number)
    case 'lt':
      return typeof value === 'number' && value < (condition.value as number)
    case 'lte':
      return typeof value === 'number' && value <= (condition.value as number)
    case 'contains':
      return String(value).includes(String(condition.value))
    case 'in':
      return Array.isArray(condition.value) && (condition.value as unknown[]).includes(value)
    case 'between':
      if (Array.isArray(condition.value) && condition.value.length === 2 && typeof value === 'number') {
        const num = value as number
        const min = condition.value[0] as number
        const max = condition.value[1] as number
        return num >= min && num <= max
      }
      return false
    default:
      return false
  }
}

export function evaluateAllConditions(
  conditions: RuleCondition[],
  context: RuleExecutionContext
): boolean {
  if (conditions.length === 0) return true

  let result = evaluateCondition(conditions[0], context)

  for (let i = 1; i < conditions.length; i++) {
    const condition = conditions[i]
    const currentResult = evaluateCondition(condition, context)

    if (condition.logicOperator === 'or') {
      result = result || currentResult
    } else {
      result = result && currentResult
    }
  }

  return result
}

export async function executeAction(
  action: RuleAction,
  context: RuleExecutionContext
): Promise<void> {
  switch (action.type) {
    case 'set_field':
      context.entity[action.target] = action.params.value
      break
    case 'update_status':
      context.entity.status = action.params.status
      break
    case 'create_record':
      console.log('Creating record:', action.params)
      break
    case 'send_notification':
      console.log('Sending notification:', action.params)
      break
    case 'calculate':
      if (action.params.formula) {
        console.log('Executing formula:', action.params.formula)
      }
      break
  }
}

export async function executeRule(
  rule: RuleConfig,
  context: RuleExecutionContext
): Promise<boolean> {
  if (!rule.isActive) return false

  const now = dayjs()
  if (rule.effectiveStartTime && now.isBefore(rule.effectiveStartTime)) return false
  if (rule.effectiveEndTime && now.isAfter(rule.effectiveEndTime)) return false

  if (!rule.applyScope.includes(context.entityType)) return false

  if (!evaluateAllConditions(rule.conditions, context)) return false

  for (const action of rule.actions) {
    await executeAction(action, context)
  }

  return true
}

export async function getRules(): Promise<RuleConfig[]> {
  const db = await getDB()
  return db.getAll('ruleConfigs')
}

export async function getActiveRules(ruleType?: string): Promise<RuleConfig[]> {
  const db = await getDB()
  let rules = await db.getAll('ruleConfigs')

  rules = rules.filter((r) => r.isActive)

  if (ruleType) {
    rules = rules.filter((r) => r.ruleType === ruleType)
  }

  return rules.sort((a, b) => b.priority - a.priority)
}

export async function createRule(data: Partial<RuleConfig>): Promise<RuleConfig> {
  const db = await getDB()
  const now = dayjs().toISOString()

  const rule: RuleConfig = {
    id: uuidv4(),
    code: data.code || `RULE-${Date.now()}`,
    name: data.name || '',
    status: data.status || 'draft',
    createdAt: now,
    updatedAt: now,
    createdBy: data.createdBy || 'system',
    updatedBy: 'system',
    remark: data.remark,
    batchId: data.batchId,
    version: 1,
    ruleCode: data.ruleCode || `RULE-${Date.now()}`,
    ruleName: data.ruleName || '',
    ruleType: data.ruleType || 'validation',
    description: data.description || '',
    conditions: data.conditions || [],
    actions: data.actions || [],
    isActive: data.isActive ?? true,
    priority: data.priority || 0,
    applyScope: data.applyScope || [],
    effectiveStartTime: data.effectiveStartTime || now,
    effectiveEndTime: data.effectiveEndTime,
    lastExecuteTime: data.lastExecuteTime,
    executeCount: data.executeCount || 0,
  }

  await db.add('ruleConfigs', rule)
  return rule
}

export async function updateRule(id: string, data: Partial<RuleConfig>): Promise<RuleConfig> {
  const db = await getDB()
  const existing = await db.get('ruleConfigs', id)

  if (!existing) {
    throw new Error(`Rule with id ${id} not found`)
  }

  const updated: RuleConfig = {
    ...existing,
    ...data,
    id: existing.id,
    updatedAt: dayjs().toISOString(),
    version: existing.version + 1,
  }

  await db.put('ruleConfigs', updated)
  return updated
}

export async function deleteRule(id: string): Promise<void> {
  const db = await getDB()
  await db.delete('ruleConfigs', id)
}
