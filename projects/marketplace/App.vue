<script>
import ProjectHeader from '../../shared/components/ProjectHeader.vue'
import RequestState from '../../shared/components/RequestState.vue'
import { request, errorMessage } from '../../shared/api.js'
import ProductForm from './components/ProductForm.vue'
import ProductCard from './components/ProductCard.vue'

export default {
  components: { ProjectHeader, RequestState, ProductForm, ProductCard },
  data() {
    return {
      products: [],
      filters: { title: '', category: '', sort: '', mine: false },
      loading: false,
      error: '',
      saving: false,
      formError: '',
      notice: '',
      selectedProduct: null,
      formVersion: 0,
      controller: null,
      timer: null
    }
  },
  watch: {
    'filters.title'() {
      clearTimeout(this.timer)
      this.timer = setTimeout(this.loadProducts, 250)
    },
    'filters.category': 'loadProducts',
    'filters.sort': 'loadProducts',
    'filters.mine': 'loadProducts'
  },
  mounted() {
    this.loadProducts()
  },
  beforeUnmount() {
    clearTimeout(this.timer)
    this.controller?.abort()
  },
  methods: {
    async loadProducts() {
      clearTimeout(this.timer)
      this.controller?.abort()
      const controller = new AbortController()
      this.controller = controller
      this.loading = true
      this.error = ''
      const query = new URLSearchParams(this.filters)

      try {
        this.products = await request('/products?' + query, { signal: controller.signal })
      } catch (error) {
        if (error.name !== 'AbortError') this.error = errorMessage(error)
      } finally {
        if (this.controller === controller) this.loading = false
      }
    },
    edit(product) {
      this.notice = ''
      this.formError = ''
      this.selectedProduct = product
      this.formVersion++
    },
    cancel() {
      this.selectedProduct = null
      this.formError = ''
      this.formVersion++
    },
    async save(values) {
      if (this.saving) return
      this.saving = true
      this.formError = ''
      this.notice = ''
      try {
        const editing = this.selectedProduct
        await request(editing ? '/products/' + editing.id : '/products', {
          method: editing ? 'PUT' : 'POST',
          body: values
        })
        this.cancel()
        this.notice = 'Объявление сохранено'
        await this.loadProducts()
      } catch (error) {
        this.formError = errorMessage(error)
      } finally {
        this.saving = false
      }
    },
    async remove(id) {
      if (this.saving || !window.confirm('Удалить объявление?')) return
      this.saving = true
      this.formError = ''
      this.notice = ''
      try {
        await request('/products/' + id, { method: 'DELETE' })
        if (this.selectedProduct?.id === id) this.cancel()
        this.notice = 'Объявление удалено'
        await this.loadProducts()
      } catch (error) {
        this.formError = errorMessage(error)
      } finally {
        this.saving = false
      }
    }
  }
}
</script>

<template>
  <ProjectHeader title="Объявления" subtitle="Каталог вещей" />
  <main class="shell layout">
    <div>
      <div class="section-bar">
        <div class="tabs">
          <button type="button" :class="['tab', { active: !filters.mine }]" :aria-pressed="!filters.mine" @click="filters.mine = false">Все объявления</button>
          <button type="button" :class="['tab', { active: filters.mine }]" :aria-pressed="filters.mine" @click="filters.mine = true">Мои объявления</button>
        </div>
        <span class="muted" aria-live="polite">{{ loading ? 'Загрузка…' : 'Найдено: ' + products.length }}</span>
      </div>
      <div class="filter-grid">
        <label class="field">Поиск <input v-model="filters.title" type="search" placeholder="Название вещи" /></label>
        <label class="field">Категория
          <select v-model="filters.category">
            <option value="">Все категории</option><option>Техника</option><option>Одежда</option><option>Для дома</option><option>Другое</option>
          </select>
        </label>
        <label class="field">Сортировка
          <select v-model="filters.sort">
            <option value="">Сначала новые</option><option value="price-asc">Дешевле</option><option value="price-desc">Дороже</option>
          </select>
        </label>
      </div>
      <RequestState :loading="loading" :error="error" :empty="!products.length" empty-text="Объявления не найдены" @retry="loadProducts">
        <div class="card-list">
          <ProductCard v-for="product in products" :key="product.id" :product="product" :disabled="saving" @edit="edit" @remove="remove" />
        </div>
      </RequestState>
    </div>
    <aside class="panel">
      <ProductForm :key="formVersion" :product="selectedProduct" :saving="saving" :error="formError" @save="save" @cancel="cancel" />
      <p v-if="notice" class="success notice" role="status">{{ notice }}</p>
      <p class="muted demo">Деморежим: свои объявления доступны для редактирования и удаления</p>
    </aside>
  </main>
</template>

<style scoped>
.notice, .demo { margin-top: 15px; font-size: 13px }
</style>
