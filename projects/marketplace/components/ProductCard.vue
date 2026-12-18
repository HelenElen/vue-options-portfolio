<script>
import { formatPrice } from '../../../shared/format.js'

export default {
  props: {
    product: { type: Object, required: true },
    disabled: { type: Boolean, default: false }
  },
  emits: ['edit', 'remove'],
  methods: { formatPrice }
}
</script>

<template>
  <article class="item-card product-card">
    <div class="product-main">
      <div class="actions">
        <span class="badge">{{ product.category }}</span>
        <span v-if="product.asNew" class="badge">Новая вещь</span>
      </div>
      <h3>{{ product.title }}</h3>
      <p>{{ product.description }}</p>
    </div>
    <div class="product-side">
      <strong>{{ formatPrice(product.price) }}</strong>
      <span v-if="product.isMine" class="muted owner-label">Моё объявление</span>
      <div v-if="product.isMine" class="actions">
        <button type="button" class="button secondary" :disabled="disabled" @click="$emit('edit', product)">Изменить</button>
        <button type="button" class="button danger" :disabled="disabled" @click="$emit('remove', product.id)">Удалить</button>
      </div>
    </div>
  </article>
</template>

<style scoped>
.product-card { display: flex; justify-content: space-between; gap: 18px; align-items: flex-start }
.product-main { min-width: 0 }
.product-main h3 { margin-top: 12px }
.product-side { display: flex; flex-direction: column; align-items: flex-end; gap: 8px; flex-shrink: 0 }
.product-side strong { font-size: 22px; white-space: nowrap }
.owner-label { font-size: 12px }
.product-side .button { min-height: 36px; padding: 6px 10px }
@media (max-width: 590px) {
  .product-card { flex-direction: column }
  .product-side { align-items: flex-start }
}
</style>
