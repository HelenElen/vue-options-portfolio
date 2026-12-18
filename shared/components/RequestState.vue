<script>
export default {
  props: {
    loading: { type: Boolean, default: false },
    error: { type: String, default: '' },
    empty: { type: Boolean, default: false },
    emptyText: { type: String, default: 'Нет данных' }
  },
  emits: ['retry']
}
</script>

<template>
  <div v-if="loading" class="state" role="status">Загрузка…</div>
  <div v-else-if="error" class="state state-error" role="alert">
    <p>{{ error }}</p>
    <button class="button secondary" type="button" @click="$emit('retry')">Повторить</button>
  </div>
  <div v-else-if="empty" class="state" role="status">{{ emptyText }}</div>
  <slot v-else />
</template>
