<script>
import RequestState from '../../../shared/components/RequestState.vue'
import { request, errorMessage } from '../../../shared/api.js'

export default {
  components: { RequestState },
  data() {
    return { users: [], loading: false, error: '', controller: null }
  },
  mounted() {
    this.loadFriends()
  },
  beforeUnmount() {
    this.controller?.abort()
  },
  methods: {
    async loadFriends() {
      this.controller?.abort()
      const controller = new AbortController()
      this.controller = controller
      this.loading = true
      this.error = ''
      try {
        this.users = await request('/social/users', { signal: controller.signal })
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
    <div class="section-bar"><h2>Участники</h2></div>
    <RequestState :loading="loading" :error="error" :empty="!users.length" @retry="loadFriends">
      <div class="card-list">
        <article v-for="user in users" :key="user.id" class="item-card person">
          <span :class="['avatar', user.color]">{{ user.initials }}</span>
          <div class="person-info"><h3>{{ user.name }}</h3><p>{{ user.role }}</p></div>
          <RouterLink class="button secondary" :to="{ name: 'user', params: { username: user.username } }">Профиль</RouterLink>
        </article>
      </div>
    </RequestState>
  </section>
</template>

<style scoped>
.person { display: flex; gap: 12px; align-items: center; flex-wrap: wrap }
.person-info { flex: 1; min-width: 90px }
.person-info p { margin-top: 3px; font-size: 13px }
</style>
