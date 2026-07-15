<script setup>
import AnimatedCharacter from './AnimatedCharacter.vue'
defineProps({ result: { type: Object, required: true }, candidate: { type: Object, required: true } })
defineEmits(['restart'])
const metricLabels = { delivery: 'Delivery', reliability: 'Надёжность', teamHealth: 'Команда', leadership: 'Лидерство' }
</script>

<template>
  <section class="career-scene">
    <div class="career-hero">
      <div class="grade-orbit"><span>ТВОЯ ОЦЕНКА</span><strong>{{ result.leadershipGrade }}</strong></div>
      <div class="career-character"><AnimatedCharacter :candidate="candidate" action="celebrate" /></div>
      <div class="career-copy"><span class="intro-badge">КАРЬЕРНЫЙ РЕЗУЛЬТАТ</span><h2>{{ result.leadershipVerdict }}</h2><p>{{ result.interview.analysis }}</p></div>
    </div>

    <div class="career-metrics">
      <article v-for="(label, key) in metricLabels" :key="key">
        <div class="career-ring" :style="{'--score': result.metrics[key]}"><strong>{{ result.metrics[key] }}</strong></div>
        <span>{{ label }}</span>
      </article>
      <article class="overall-metric"><div><small>ОБЩИЙ РЕЗУЛЬТАТ</small><strong>{{ result.metrics.overall }}</strong></div></article>
    </div>

    <div class="career-content">
      <article class="history-panel">
        <div class="panel-title"><span>◇</span> ИСТОРИЯ РЕШЕНИЙ</div>
        <div v-for="item in result.history" :key="item.round" class="history-item">
          <i>{{ item.round }}</i><div><strong>{{ item.scenarioId }}</strong><span>{{ item.consequence }}</span></div><b :class="item.score >= 0 ? 'positive' : 'negative'">{{ item.score >= 0 ? '+' : '' }}{{ item.score }}</b>
        </div>
      </article>
      <article class="development-panel">
        <div class="panel-title"><span>♛</span> РАЗВИТИЕ СОТРУДНИКА</div>
        <h3>{{ result.interview.hiredCandidateName }}</h3>
        <ul><li v-for="item in result.interview.strengths" :key="item">{{ item }}</li></ul>
        <h4>Следующие шаги</h4>
        <ol><li v-for="item in result.interview.learningRoadmap" :key="item">{{ item }}</li></ol>
      </article>
    </div>

    <button class="primary-button" @click="$emit('restart')">Начать новую игру</button>
  </section>
</template>
