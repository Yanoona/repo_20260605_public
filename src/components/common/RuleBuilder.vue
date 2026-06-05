<template>
  <div class="rule-builder">
    <div class="conditions-section">
      <h4>条件设置</h4>
      <div v-for="(condition, index) in conditions" :key="index" class="condition-row">
        <el-select v-model="condition.field" placeholder="字段" class="field-select">
          <el-option v-for="field in fields" :key="field.value" :label="field.label" :value="field.value" />
        </el-select>
        <el-select v-model="condition.operator" placeholder="操作符" class="operator-select">
          <el-option label="等于" value="eq" />
          <el-option label="不等于" value="ne" />
          <el-option label="大于" value="gt" />
          <el-option label="大于等于" value="gte" />
          <el-option label="小于" value="lt" />
          <el-option label="小于等于" value="lte" />
          <el-option label="包含" value="contains" />
          <el-option label="在列表中" value="in" />
        </el-select>
        <el-input v-model="condition.value" placeholder="值" class="value-input" />
        <el-select
          v-if="index < conditions.length - 1"
          v-model="condition.logicOperator"
          class="logic-select"
        >
          <el-option label="且" value="and" />
          <el-option label="或" value="or" />
        </el-select>
        <el-button :icon="Delete" type="danger" text @click="removeCondition(index)" />
      </div>
      <el-button :icon="Plus" @click="addCondition">添加条件</el-button>
    </div>

    <div class="preview-section">
      <h4>规则预览</h4>
      <div class="rule-preview">
        <code>{{ ruleExpression }}</code>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { Delete, Plus } from '@element-plus/icons-vue'
import type { RuleCondition } from '@/types'

interface Props {
  modelValue: RuleCondition[]
  fields: { label: string; value: string }[]
}

interface Emits {
  (e: 'update:modelValue', value: RuleCondition[]): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const conditions = ref<RuleCondition[]>(props.modelValue.length > 0 ? props.modelValue : [])

const operatorLabels: Record<string, string> = {
  eq: '=',
  ne: '≠',
  gt: '>',
  gte: '≥',
  lt: '<',
  lte: '≤',
  contains: '包含',
  in: '在列表中',
}

const ruleExpression = computed(() => {
  return conditions.value
    .map((cond, index) => {
      const field = props.fields.find((f) => f.value === cond.field)?.label || cond.field
      const op = operatorLabels[cond.operator] || cond.operator
      const logic = index < conditions.value.length - 1 ? ` ${cond.logicOperator || 'and'} ` : ''
      return `${field} ${op} "${cond.value}"${logic}`
    })
    .join('')
})

function addCondition() {
  conditions.value.push({
    field: props.fields[0]?.value || '',
    operator: 'eq',
    value: '',
    logicOperator: 'and',
  })
  emitChange()
}

function removeCondition(index: number) {
  conditions.value.splice(index, 1)
  emitChange()
}

function emitChange() {
  emit('update:modelValue', conditions.value)
}
</script>

<style lang="scss" scoped>
.rule-builder {
  padding: 16px;
}

.conditions-section,
.preview-section {
  margin-bottom: 20px;

  h4 {
    margin-bottom: 12px;
    font-size: 14px;
    font-weight: 600;
  }
}

.condition-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.field-select {
  width: 150px;
}

.operator-select {
  width: 100px;
}

.value-input {
  width: 150px;
}

.logic-select {
  width: 80px;
}

.rule-preview {
  padding: 12px;
  background: #f5f7fa;
  border-radius: 4px;

  code {
    font-family: monospace;
    font-size: 14px;
    color: #303133;
  }
}
</style>
