<script setup>
import { onMounted } from 'vue'; import { gsap } from 'gsap'; import AnimatedCharacter from './AnimatedCharacter.vue'
const props=defineProps({summary:Object,candidates:Array}); defineEmits(['continue'])
onMounted(()=>gsap.from('.result-card',{y:35,opacity:0,stagger:.12,duration:.55,ease:'back.out(1.4)'}))
const data=id=>props.summary.candidates.find(c=>c.id===id)
</script>
<template><section class="stats-scene"><div class="intro-badge">ИНТЕРВЬЮ ЗАВЕРШЕНО</div><h2>Кого ты считал сильнее?</h2><p>Ты выбрал правильный ответ {{ summary.correctAnswers }} раз из {{ summary.totalRounds }}.</p><div class="result-grid"><article class="result-card" v-for="c in candidates" :key="c.id"><AnimatedCharacter :candidate="c" :action="data(c.id).correctAnswersGiven>=4?'celebrate':'idle'" compact/><h3>{{ c.name }}</h3><div class="metric"><span>Ты выбрал</span><strong>{{ data(c.id).selectedTimes }}</strong></div><div class="metric"><span>Верных ответов</span><strong>{{ data(c.id).correctAnswersGiven }}</strong></div><p>{{ data(c.id).verdict }}</p></article></div><button class="primary-button" @click="$emit('continue')">Перейти к найму</button></section></template>
