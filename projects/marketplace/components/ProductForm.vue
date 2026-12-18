<script>
const emptyProduct = () => ({ title: '', description: '', category: 'Техника', price: '', asNew: false })

export default {
  props: {
    product: { type: Object, default: null },
    saving: { type: Boolean, default: false },
    error: { type: String, default: '' }
  },
  emits: ['save', 'cancel'],
  data() {
    return { form: emptyProduct() }
  },
  watch: {
    product: {
      immediate: true,
      handler(value) {
        this.form = value ? { ...value } : emptyProduct()
      }
    }
  },
  methods: {
    submit() {
      this.$emit('save', { ...this.form, title: this.form.title.trim(), description: this.form.description.trim() })
    }
  }
}
</script>

<template>
  <form class="form-grid" @submit.prevent="submit">
    <h2>{{ product ? 'Редактировать' : 'Новое объявление' }}</h2>
    <label class="field">Название
      <input v-model.trim="form.title" required maxlength="100" placeholder="Например, настольная лампа" />
    </label>
    <label class="field">Категория
      <select v-model="form.category">
        <option>Техника</option><option>Одежда</option><option>Для дома</option><option>Другое</option>
      </select>
    </label>
    <label class="field">Цена, ₽
      <input v-model.number="form.price" required type="number" min="1" max="10000000" step="1" />
    </label>
    <label class="field">Описание
      <textarea v-model.trim="form.description" required maxlength="1000" placeholder="Состояние, комплектация, детали"></textarea>
    </label>
    <label class="checkbox"><input v-model="form.asNew" type="checkbox" /> Новая вещь</label>
    <p v-if="error" class="error" role="alert">{{ error }}</p>
    <div class="actions">
      <button class="button primary" :disabled="saving">{{ saving ? 'Сохранение…' : 'Сохранить' }}</button>
      <button v-if="product" class="button secondary" type="button" :disabled="saving" @click="$emit('cancel')">Отмена</button>
    </div>
  </form>
</template>
