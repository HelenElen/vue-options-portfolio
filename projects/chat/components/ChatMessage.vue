<script>
import { formatDate } from '../../../shared/format.js'

export default {
  props: {
    message: { type: Object, required: true },
    own: { type: Boolean, default: false }
  },
  methods: { formatDate }
}
</script>

<template>
  <article :class="['message', { own }]">
    <div class="message-meta"><strong>{{ message.username }}</strong><time :datetime="message.createdAt">{{ formatDate(message.createdAt, { hour: '2-digit', minute: '2-digit' }) }}</time></div>
    <p>{{ message.text }}</p>
  </article>
</template>

<style scoped>
.message { background: #f0f3f1; padding: 10px 14px; align-self: flex-start; max-width: 85%; border-radius: 4px 12px 12px; min-width: 0 }
.message.own { align-self: flex-end; background: #dcece3; border-radius: 12px 4px 12px 12px }
.message-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; font-size: 12px; color: var(--accent) }
.message-meta strong { overflow-wrap: anywhere }
.message-meta time { color: var(--muted) }
.message p { margin-top: 3px; white-space: pre-wrap; overflow-wrap: anywhere }
</style>
