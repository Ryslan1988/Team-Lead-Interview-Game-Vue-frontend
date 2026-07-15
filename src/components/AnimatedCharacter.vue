<script setup>
import { computed } from 'vue'
import alex from '../assets/characters/alex.png'
import mira from '../assets/characters/mira.png'
import max from '../assets/characters/max.png'

const props = defineProps({
  candidate: { type: Object, required: true },
  action: { type: String, default: 'idle' },
  compact: Boolean
})

const portraits = { alex, mira, max }
const portrait = computed(() => portraits[props.candidate.id] || alex)
</script>

<template>
  <div class="character-illustration" :class="[`action-${action}`, { compact }]">
    <div v-if="action === 'thinking'" class="thought-cloud"><i></i><i></i><i></i></div>
    <div v-if="action === 'celebrate'" class="character-sparks"><b>✦</b><b>✦</b><b>★</b></div>
    <img :src="portrait" :alt="candidate.name" draggable="false" />
    <div class="character-glow"></div>
  </div>
</template>
