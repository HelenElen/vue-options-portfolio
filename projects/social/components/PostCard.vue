<script>
import { formatDate } from '../../../shared/format.js'

export default {
  props: {
    post: { type: Object, required: true },
    removable: { type: Boolean, default: false },
    busy: { type: Boolean, default: false }
  },
  emits: ['remove'],
  methods: { formatDate }
}
</script>

<template>
  <article class="item-card">
    <div class="post-header">
      <RouterLink :to="{ name: 'user', params: { username: post.author.username } }" class="post-author">
        <span :class="['avatar', post.author.color]">{{ post.author.initials }}</span>
        <div><strong>{{ post.author.name }}</strong><small>{{ formatDate(post.createdAt, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) }}</small></div>
      </RouterLink>
      <button v-if="removable" type="button" class="button danger" :disabled="busy" @click="$emit('remove', post.id)">Удалить</button>
    </div>
    <p class="post-content">{{ post.content }}</p>
  </article>
</template>

<style scoped>
.post-header { display: flex; justify-content: space-between; gap: 12px; align-items: center }
.post-author { display: flex; align-items: center; gap: 10px; color: inherit }
.post-author small { display: block; color: var(--muted); font-size: 12px }
.post-content { color: #23322f; margin-top: 16px; line-height: 1.65 }
</style>
