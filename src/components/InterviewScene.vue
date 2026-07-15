<script setup>
import { computed, ref, watch } from 'vue'
import AnimatedCharacter from './AnimatedCharacter.vue'
import robot from '../assets/robot.png'
import questionCube from '../assets/question-cube.png'

const props = defineProps({ game:Object, question:Object, result:Object, loading:Boolean })
const emit = defineEmits(['ask','choose'])
const selected = ref(null)
watch(() => props.question?.id, () => { selected.value = null })
const answers = computed(() => Object.fromEntries((props.question?.answers || []).map(a => [a.candidateId, a.text])))
function choose(id){ if(props.result || props.loading) return; selected.value=id; emit('choose',id) }
function action(id){ if(!props.question) return id==='alex'?'wave':'idle'; if(!props.result) return 'thinking'; if(id===props.result.correctCandidateId) return 'celebrate'; if(id===props.result.selectedCandidateId) return 'sad'; return 'idle' }
function cardClass(id){ if(!props.result) return selected.value===id?'selected':''; return id===props.result.correctCandidateId?'correct':id===props.result.selectedCandidateId?'wrong':'muted' }
</script>

<template>
<section class="interview-scene dashboard-scene">
  <div class="candidates-panel">
    <div class="panel-title"><span>♧</span> ТВОИ КАНДИДАТЫ</div>
    <div class="candidate-grid showcase-grid">
      <article v-for="c in game.candidates" :key="c.id" class="candidate-card showcase-card" :class="cardClass(c.id)" @click="question && choose(c.id)">
        <div class="candidate-heading"><h3>{{ c.name }}</h3><span :class="`accent-${c.id}`">{{ c.role }}</span></div>
        <AnimatedCharacter :candidate="c" :action="action(c.id)"/>
        <div v-if="!question" class="waiting-label">⌛ Ожидает вопроса</div>
        <div v-else class="speech-card answer-bubble"><span class="speech-name">ОТВЕТ КАНДИДАТА</span>{{ answers[c.id] }}</div>
        <button v-if="question" :disabled="!!result || loading">Выбрать ответ</button>
      </article>
    </div>
  </div>

  <div v-if="!question" class="ask-panel">
    <img class="question-cube" :src="questionCube" alt="Вопрос" />
    <div class="ask-copy"><h2>Готов задать вопрос кандидатам?</h2><p>Нажми кнопку, чтобы получить новый вопрос и услышать ответы кандидатов.</p></div>
    <button class="primary-button ask-button" :disabled="loading" @click="$emit('ask')">▷ {{ loading ? 'ЗАГРУЖАЕМ...' : 'ЗАДАТЬ ВОПРОС' }}</button>
  </div>

  <template v-else>
    <div class="current-question-panel">
      <div><span class="eyebrow">ТЕКУЩИЙ ВОПРОС</span><h2>{{ question.text }}</h2><p>{{ question.hint }}</p></div>
      <div class="round-badge">РАУНД<strong>{{ question.round }}/{{ question.totalRounds }}</strong></div>
    </div>
    <div v-if="result" class="round-result" :class="result.correct?'success':'failure'">
      <div><strong>{{ result.correct ? 'Верное решение' : 'Неверный выбор' }}</strong><span>{{ result.reaction }}</span></div>
      <button v-if="result.canAskNextQuestion" class="primary-button" @click="$emit('ask')">Следующий вопрос</button>
      <span v-else class="loading-next">Формируем статистику...</span>
    </div>
  </template>

  <div class="activity-row">
    <div class="ai-helper"><img :src="robot" alt="AI помощник"><div><strong>AI-помощник</strong><p>Оценивай аргументацию, а не только уверенность кандидата.</p></div></div>
    <div class="activity-card"><span class="eyebrow">ПОСЛЕДНЯЯ АКТИВНОСТЬ</span><ul><li>Игра создана</li><li v-if="question">Получен вопрос — раунд {{ question.round }}</li><li v-if="selected">Выбран ответ кандидата</li></ul></div>
  </div>
</section>
</template>
