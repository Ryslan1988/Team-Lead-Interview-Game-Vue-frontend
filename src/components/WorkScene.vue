<script setup>
import { computed } from 'vue'
import AnimatedCharacter from './AnimatedCharacter.vue'

const props = defineProps({
  hireResult: { type: Object, required: true },
  candidate: { type: Object, required: true },
  work: { type: Object, default: null },
  decision: { type: Object, default: null },
  loading: Boolean
})
const emit = defineEmits(['next', 'decide'])

const metrics = computed(() => props.decision?.metrics || props.work?.metrics || {
  delivery: 50, reliability: 50, teamHealth: 50, leadership: 50, overall: 50
})
const scenario = computed(() => props.work?.scenario)
const locked = computed(() => props.loading || Boolean(props.decision))
const metricItems = computed(() => [
  { key: 'delivery', label: 'Delivery', icon: '⚡' },
  { key: 'reliability', label: 'Надёжность', icon: '◆' },
  { key: 'teamHealth', label: 'Команда', icon: '♥' },
  { key: 'leadership', label: 'Лидерство', icon: '♛' }
])

function delta(key) {
  const value = props.decision?.delta?.[key]
  if (value == null || value === 0) return ''
  return value > 0 ? `+${value}` : `${value}`
}
</script>

<template>
  <section class="work-scene">
    <div v-if="!work" class="onboarding-card">
      <div class="onboarding-character">
        <AnimatedCharacter :candidate="candidate" action="celebrate" />
      </div>
      <div class="onboarding-copy">
        <span class="intro-badge">СОТРУДНИК НАНЯТ</span>
        <h2>{{ hireResult.hiredCandidateName }} выходит в команду</h2>
        <p>{{ hireResult.message }}</p>
        <div class="hire-summary">
          <article><span>Вердикт</span><strong>{{ hireResult.interviewResult.hiringVerdict }}</strong></article>
          <article><span>Точность найма</span><strong>{{ hireResult.interviewResult.hiringAccuracy }}%</strong></article>
          <article><span>Рабочих ситуаций</span><strong>{{ hireResult.workScenarioCount }}</strong></article>
        </div>
        <button class="primary-button work-start" :disabled="loading" @click="emit('next')">
          {{ loading ? 'Загрузка...' : 'Начать первый рабочий день' }}
        </button>
      </div>
    </div>

    <template v-else>
      <div class="work-header">
        <div>
          <span class="topic-chip">{{ scenario.type }}</span>
          <h2>{{ scenario.title }}</h2>
          <p>{{ scenario.description }}</p>
        </div>
        <div class="work-round"><span>СИТУАЦИЯ</span><strong>{{ work.scenarioNumber }} / {{ work.totalScenarios }}</strong></div>
      </div>

      <div class="work-layout">
        <div class="employee-dialog">
          <div class="work-character"><AnimatedCharacter :candidate="candidate" :action="decision ? (decision.positive ? 'celebrate' : 'sad') : 'thinking'" /></div>
          <div class="dialog-box">
            <span>{{ candidate.name }} · новый сотрудник</span>
            <p>{{ decision?.employeeReaction || scenario.employeeMessage }}</p>
          </div>
        </div>

        <aside class="metrics-panel">
          <div class="metrics-title"><span>СОСТОЯНИЕ КОМАНДЫ</span><strong>{{ metrics.overall }}</strong></div>
          <div v-for="item in metricItems" :key="item.key" class="metric-row">
            <div><i>{{ item.icon }}</i><span>{{ item.label }}</span><b :class="{positive: decision?.delta?.[item.key] > 0, negative: decision?.delta?.[item.key] < 0}">{{ delta(item.key) }}</b></div>
            <div class="metric-track"><i :style="{width: metrics[item.key] + '%'}"></i></div>
            <strong>{{ metrics[item.key] }}</strong>
          </div>
        </aside>
      </div>

      <div v-if="!decision" class="decision-section">
        <div class="panel-title"><span>◇</span> ТВОЁ РЕШЕНИЕ КАК TEAM LEAD</div>
        <div class="decision-grid">
          <article v-for="(option, index) in scenario.options" :key="option.id" class="work-option">
            <span class="option-number">0{{ index + 1 }}</span>
            <h3>{{ option.title }}</h3>
            <p>{{ option.description }}</p>
            <button :disabled="locked" @click="emit('decide', option.id)">Выбрать решение</button>
          </article>
        </div>
      </div>

      <div v-else class="decision-result" :class="decision.positive ? 'is-positive' : 'is-negative'">
        <div class="result-icon">{{ decision.positive ? '✓' : '!' }}</div>
        <div>
          <span>{{ decision.positive ? 'СИЛЬНОЕ РЕШЕНИЕ' : 'РИСКОВАННОЕ РЕШЕНИЕ' }}</span>
          <h3>{{ decision.consequence }}</h3>
          <p>Общий эффект: <b :class="decision.delta.total >= 0 ? 'positive' : 'negative'">{{ decision.delta.total >= 0 ? '+' : '' }}{{ decision.delta.total }}</b></p>
        </div>
        <button class="primary-button" :disabled="loading" @click="emit('next')">
          {{ decision.finished ? 'Посмотреть карьерный итог' : 'Следующая ситуация' }}
        </button>
      </div>
    </template>
  </section>
</template>
