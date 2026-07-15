<script setup>
import { computed, nextTick, ref } from 'vue'
import { gsap } from 'gsap'
import IntroScene from './components/IntroScene.vue'
import InterviewScene from './components/InterviewScene.vue'
import StatsScene from './components/StatsScene.vue'
import HireScene from './components/HireScene.vue'
import WorkScene from './components/WorkScene.vue'
import CareerResultScene from './components/CareerResultScene.vue'
import AnimatedCharacter from './components/AnimatedCharacter.vue'
import { gameApi } from './api/gameApi'

const scene = ref('intro')
const game = ref(null)
const question = ref(null)
const answerResult = ref(null)
const summary = ref(null)
const hireResult = ref(null)
const work = ref(null)
const workDecision = ref(null)
const careerResult = ref(null)
const loading = ref(false)
const error = ref('')

const round = computed(() => question.value?.round || summary.value?.totalRounds || 0)
const totalRounds = computed(() => game.value?.totalRounds || 10)
const progress = computed(() => Math.round((Math.min(round.value, totalRounds.value) / totalRounds.value) * 100))
const workProgress = computed(() => work.value ? Math.round((work.value.scenarioNumber / work.value.totalScenarios) * 100) : 0)
const sceneLabel = computed(() => ({ intro: 'Старт', interview: 'Игра', stats: 'Статистика', hire: 'Найм', work: 'Работа', career: 'Результат' }[scene.value]))
const hiredCandidate = computed(() => game.value?.candidates?.find(c => c.id === hireResult.value?.hiredCandidateId))

async function transition(next) {
  const stage = document.querySelector('.scene-stage')
  if (stage) await gsap.to(stage, { opacity: 0, y: 14, duration: .18 })
  scene.value = next
  await nextTick()
  gsap.fromTo('.scene-stage', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: .38, ease: 'power3.out' })
}

async function run(task) {
  error.value = ''; loading.value = true
  try { return await task() } catch (e) { error.value = e.message || 'Не удалось выполнить запрос'; throw e } finally { loading.value = false }
}

async function startGame() {
  try {
    game.value = await run(() => gameApi.start())
    question.value = null; answerResult.value = null; summary.value = null; hireResult.value = null
    work.value = null; workDecision.value = null; careerResult.value = null
    await transition('interview')
  } catch { }
}

async function askQuestion() {
  try {
    answerResult.value = null
    const response = await run(() => gameApi.askQuestion(game.value.sessionId))
    question.value = response.question
  } catch { }
}

async function chooseAnswer(candidateId) {
  try {
    answerResult.value = await run(() => gameApi.answer(game.value.sessionId, candidateId))
    if (answerResult.value.status === 'READY_TO_HIRE') {
      setTimeout(async () => {
        summary.value = await run(() => gameApi.summary(game.value.sessionId))
        await transition('stats')
      }, 1300)
    }
  } catch { }
}

const goToHire = () => transition('hire')
async function hire(candidateId) {
  try {
    hireResult.value = await run(() => gameApi.hire(game.value.sessionId, candidateId))
    work.value = null
    workDecision.value = null
    await transition('work')
  } catch { }
}

async function nextWorkStep() {
  try {
    if (workDecision.value?.finished) {
      careerResult.value = await run(() => gameApi.careerResult(game.value.sessionId))
      await transition('career')
      return
    }
    workDecision.value = null
    work.value = await run(() => gameApi.nextWorkScenario(game.value.sessionId))
  } catch { }
}

async function chooseWorkDecision(optionId) {
  try {
    workDecision.value = await run(() => gameApi.workDecision(game.value.sessionId, optionId))
  } catch { }
}
</script>

<template>
  <div class="app-shell">
    <div class="cave cave-left"></div><div class="cave cave-right"></div>
    <div class="crystal crystal-a"></div><div class="crystal crystal-b"></div><div class="crystal crystal-c"></div>
    <header class="topbar">
      <div class="brand"><div class="brand-mark">◆</div><div><strong>TEAM LEAD</strong><span>INTERVIEW GAME</span></div></div>
      <nav class="game-nav">
        <span :class="{active: scene==='interview'}">Игра</span>
        <span :class="{active: scene==='stats'}">Статистика</span>
        <span :class="{active: scene==='hire'}">Найм</span>
        <span :class="{active: scene==='work'}">Работа</span>
        <span :class="{active: scene==='career'}">Результат</span>
      </nav>
      <div class="status-pill"><i></i>{{ loading ? 'Запрос...' : 'API подключено' }}</div>
    </header>
    <div class="error-toast" v-if="error">{{ error }}</div>

    <main :class="{'with-side': game && (scene === 'interview' || scene === 'work')}">
      <section class="game-frame">
        <IntroScene v-if="scene === 'intro'" class="scene-stage" :loading="loading" @start="startGame" />
        <InterviewScene v-else-if="scene === 'interview'" class="scene-stage" :game="game" :question="question" :result="answerResult" :loading="loading" @ask="askQuestion" @choose="chooseAnswer" />
        <StatsScene v-else-if="scene === 'stats'" class="scene-stage" :summary="summary" :candidates="game.candidates" @continue="goToHire" />
        <HireScene v-else-if="scene === 'hire'" class="scene-stage" :summary="summary" :candidates="game.candidates" :loading="loading" @hire="hire" />
        <WorkScene v-else-if="scene === 'work'" class="scene-stage" :hire-result="hireResult" :candidate="hiredCandidate" :work="work" :decision="workDecision" :loading="loading" @next="nextWorkStep" @decide="chooseWorkDecision" />
        <CareerResultScene v-else class="scene-stage" :result="careerResult" :candidate="hiredCandidate" @restart="startGame" />
      </section>

      <aside v-if="game && scene === 'interview'" class="side-panel">
        <div class="side-block"><span class="eyebrow">ЭТАП</span><strong>{{ sceneLabel }}</strong><div class="progress-track"><div class="progress-value" :style="{ width: progress + '%' }"></div></div><div class="round-line"><span>Раунд</span><b>{{ round || 1 }} / {{ totalRounds }}</b></div></div>
        <div class="side-block rounds"><span class="eyebrow">ПРОГРЕСС</span><div class="round-dots"><i v-for="n in totalRounds" :key="n" :class="{done:n < round, current:n === (round || 1)}">{{n}}</i></div></div>
        <div class="side-block tip"><span class="eyebrow">ПОДСКАЗКА</span><p>В каждом раунде только один кандидат даёт лучший ответ. Смотри на аргументацию, а не на уверенность.</p></div>
      </aside>

      <aside v-else-if="game && scene === 'work'" class="side-panel work-side">
        <div class="side-block"><span class="eyebrow">НОВАЯ ГЛАВА</span><strong>Рабочие ситуации</strong><div class="progress-track"><div class="progress-value" :style="{ width: workProgress + '%' }"></div></div><div class="round-line"><span>Сценарий</span><b>{{ work?.scenarioNumber || 0 }} / {{ hireResult?.workScenarioCount || 5 }}</b></div></div>
        <div class="side-block hired-mini" v-if="hiredCandidate"><span class="eyebrow">ТВОЙ СОТРУДНИК</span><div class="mini-character"><AnimatedCharacter :candidate="hiredCandidate" compact /></div><strong>{{ hiredCandidate.name }}</strong><p>{{ hiredCandidate.role }}</p></div>
        <div class="side-block tip"><span class="eyebrow">КАК ИГРАТЬ</span><p>Каждое решение меняет delivery, надёжность, здоровье команды и твой уровень лидерства.</p></div>
      </aside>
    </main>
  </div>
</template>
