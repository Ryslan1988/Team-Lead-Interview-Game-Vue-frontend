<script setup>
import AnimatedCharacter from './AnimatedCharacter.vue'
defineProps({ loading: Boolean }); defineEmits(['start'])
const demo = [
  { id:'alex', name:'Алексей', role:'Senior Java Developer' },
  { id:'mira', name:'Мира', role:'Middle+ Java Developer' },
  { id:'max', name:'Максим', role:'Senior Fullstack Developer' }
]
</script>
<template><section class="intro-scene"><div class="intro-badge">10 РАУНДОВ · 3 КАНДИДАТА · 1 РЕШЕНИЕ</div><h1>Проведи техническое<br><span>собеседование</span></h1><p>Слушай аргументы, выбирай лучший ответ и реши, кого взять в команду.</p><div class="intro-characters"><div class="character" v-for="(c,i) in demo" :key="c.id"><AnimatedCharacter :candidate="c" :action="i===0?'wave':i===1?'typing':'idle'" compact/><strong>{{ c.name }}</strong><span>{{ c.role }}</span></div></div><button class="primary-button glow" :disabled="loading" @click="$emit('start')">{{ loading ? 'Создаём сессию...' : 'Начать интервью' }}</button></section></template>
