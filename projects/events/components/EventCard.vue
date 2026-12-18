<script>
import { formatDate } from '../../../shared/format.js'

export default {
  props: {
    event: { type: Object, required: true },
    selected: { type: Boolean, default: false }
  },
  emits: ['select'],
  methods: { formatDate }
}
</script>

<template>
  <button type="button" :class="['event-card', { selected }]" :aria-pressed="selected" @click="$emit('select', event.id)">
    <img :src="event.image" alt="" loading="lazy" />
    <div>
      <span class="date">{{ formatDate(event.date, { timeZone: 'UTC', day: 'numeric', month: 'long' }) }}</span>
      <strong>{{ event.title }}</strong>
      <span class="muted">{{ event.ticketsCount ? 'Мест: ' + event.ticketsCount : 'Билетов нет' }}</span>
    </div>
  </button>
</template>

<style scoped>
.event-card { display: flex; align-items: center; gap: 15px; width: 100%; padding: 12px; text-align: left; background: white; border: 1px solid var(--line); border-radius: 12px; color: inherit }
.event-card:hover, .selected { border-color: var(--accent); background: #f0f7f2 }
.event-card img { width: 115px; height: 83px; border-radius: 8px; flex-shrink: 0 }
.event-card strong, .event-card span { display: block }
.event-card strong { font-size: 16px; margin: 4px 0 }
.event-card span { font-size: 12px }
.date { color: var(--accent); font-weight: 650 }
@media (max-width: 400px) { .event-card img { width: 76px; height: 76px } }
</style>
