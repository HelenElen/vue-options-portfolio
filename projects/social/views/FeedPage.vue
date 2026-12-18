<script>
import RequestState from '../../../shared/components/RequestState.vue'
import { request, errorMessage } from '../../../shared/api.js'
import PostCard from '../components/PostCard.vue'

export default {
  components: { RequestState, PostCard },
  data() {
    return { posts: [], loading: false, error: '', controller: null }
  },
  mounted() {
    this.loadPosts()
  },
  beforeUnmount() {
    this.controller?.abort()
  },
  methods: {
    async loadPosts() {
      this.controller?.abort()
      const controller = new AbortController()
      this.controller = controller
      this.loading = true
      this.error = ''
      try {
        this.posts = await request('/social/feed', { signal: controller.signal })
      } catch (error) {
        if (error.name !== 'AbortError') this.error = errorMessage(error)
      } finally {
        if (this.controller === controller) this.loading = false
      }
    }
  }
}
</script>

<template>
  <section>
    <div class="section-bar"><h2>Лента</h2><button class="button secondary" :disabled="loading" @click="loadPosts">Обновить</button></div>
    <RequestState :loading="loading" :error="error" :empty="!posts.length" empty-text="Пока нет публикаций" @retry="loadPosts">
      <div class="card-list"><PostCard v-for="post in posts" :key="post.id" :post="post" /></div>
    </RequestState>
  </section>
</template>
