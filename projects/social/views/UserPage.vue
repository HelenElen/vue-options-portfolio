<script>
import RequestState from '../../../shared/components/RequestState.vue'
import PostCard from '../components/PostCard.vue'
import { request, errorMessage } from '../../../shared/api.js'

export default {
  components: { RequestState, PostCard },
  props: {
    username: { type: String, required: true }
  },
  data() {
    return {
      profile: null,
      loading: false,
      error: '',
      content: '',
      saving: false,
      mutationError: '',
      controller: null
    }
  },
  watch: {
    username: {
      immediate: true,
      handler() {
        this.content = ''
        this.mutationError = ''
        this.loadProfile()
      }
    }
  },
  beforeUnmount() {
    this.controller?.abort()
  },
  methods: {
    async loadProfile() {
      this.controller?.abort()
      const controller = new AbortController()
      this.controller = controller
      this.loading = true
      this.error = ''
      try {
        const profile = await request('/social/users/' + encodeURIComponent(this.username), { signal: controller.signal })
        if (!controller.signal.aborted) this.profile = profile
      } catch (error) {
        if (error.name !== 'AbortError') this.error = errorMessage(error)
      } finally {
        if (this.controller === controller) this.loading = false
      }
    },
    async createPost() {
      if (this.saving || !this.content.trim() || !this.profile?.isCurrentUser) return
      this.saving = true
      this.mutationError = ''
      const username = this.username
      try {
        const post = await request('/social/posts', { method: 'POST', body: { content: this.content } })
        if (username === this.username && this.profile?.user.username === username) {
          this.profile.posts.unshift(post)
          this.content = ''
        }
      } catch (error) {
        if (username === this.username) this.mutationError = errorMessage(error)
      } finally {
        this.saving = false
      }
    },
    async removePost(id) {
      if (this.saving || !window.confirm('Удалить публикацию?')) return
      this.saving = true
      this.mutationError = ''
      const username = this.username
      try {
        await request('/social/posts/' + id, { method: 'DELETE' })
        if (username === this.username && this.profile?.user.username === username) {
          this.profile.posts = this.profile.posts.filter(post => post.id !== id)
        }
      } catch (error) {
        if (username === this.username) this.mutationError = errorMessage(error)
      } finally {
        this.saving = false
      }
    }
  }
}
</script>

<template>
  <section>
    <RequestState :loading="loading" :error="error" :empty="!profile" @retry="loadProfile">
      <div class="profile-banner panel">
        <span :class="['avatar', profile.user.color]">{{ profile.user.initials }}</span>
        <div><h2>{{ profile.user.name }}</h2><p class="muted">{{ profile.user.role }}</p><p>{{ profile.user.info }}</p></div>
      </div>
      <form v-if="profile.isCurrentUser" class="panel form-grid post-form" @submit.prevent="createPost">
        <label class="field">Новая публикация
          <textarea v-model.trim="content" required maxlength="1500" placeholder="Поделитесь новостью"></textarea>
        </label>
        <div class="actions"><button class="button primary" :disabled="saving || !content.trim()">Опубликовать</button><small class="muted">{{ content.length }} / 1500</small></div>
      </form>
      <p v-if="mutationError" class="error" role="alert">{{ mutationError }}</p>
      <div class="section-bar posts-heading"><h2>Публикации</h2><span class="muted">{{ profile.posts.length }}</span></div>
      <div v-if="profile.posts.length" class="card-list">
        <PostCard v-for="post in profile.posts" :key="post.id" :post="post" :busy="saving" :removable="profile.isCurrentUser" @remove="removePost" />
      </div>
      <div v-else class="state">Пока нет публикаций</div>
    </RequestState>
  </section>
</template>

<style scoped>
.profile-banner { display: flex; gap: 16px; align-items: center }
.profile-banner .avatar { width: 64px; height: 64px; font-size: 26px }
.profile-banner h2 { margin: 0 0 4px }
.profile-banner p { margin-top: 4px }
.post-form { margin-top: 16px }
.posts-heading { margin-top: 24px }
</style>
