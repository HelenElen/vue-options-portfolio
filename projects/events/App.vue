<script>
import ProjectHeader from '../../shared/components/ProjectHeader.vue'
import RequestState from '../../shared/components/RequestState.vue'
import EventCard from './components/EventCard.vue'
import { request, errorMessage } from '../../shared/api.js'
import { formatDate } from '../../shared/format.js'

export default {
  components: { ProjectHeader, RequestState, EventCard },
  data() {
    return { events: [], from: '', to: '', selectedId: null, loading: false, error: '', booking: false, bookingError: '', notice: '', controller: null }
  },
  computed: {
    selectedEvent() {
      return this.events.find(event => event.id === this.selectedId)
    },
    invalidRange() {
      return Boolean(this.from && this.to && this.from > this.to)
    }
  },
  watch: {
    selectedId() {
      this.notice = ''
      this.bookingError = ''
    }
  },
  mounted() {
    this.loadEvents()
  },
  beforeUnmount() {
    this.controller?.abort()
  },
  methods: {
    formatDate,
    async loadEvents() {
      if (this.invalidRange) return
      this.controller?.abort()
      const controller = new AbortController()
      this.controller = controller
      this.loading = true
      this.error = ''
      const query = new URLSearchParams()
      if (this.from) query.set('from', this.from)
      if (this.to) query.set('to', this.to)
      try {
        const events = await request('/events?' + query, { signal: controller.signal })
        if (controller.signal.aborted) return
        this.events = events
        if (!this.selectedEvent) this.selectedId = events[0]?.id || null
      } catch (error) {
        if (error.name !== 'AbortError') this.error = errorMessage(error)
      } finally {
        if (this.controller === controller) this.loading = false
      }
    },
    reset() {
      this.from = ''
      this.to = ''
      this.loadEvents()
    },
    async register() {
      if (this.booking || !this.selectedEvent?.ticketsCount) return
      this.booking = true
      this.bookingError = ''
      this.notice = ''
      const id = this.selectedId
      try {
        const updated = await request('/events/' + id + '/register', { method: 'POST' })
        const index = this.events.findIndex(event => event.id === id)
        if (index !== -1) this.events.splice(index, 1, updated)
        if (this.selectedId === id) this.notice = 'Место забронировано'
      } catch (error) {
        if (this.selectedId === id) this.bookingError = errorMessage(error)
        if (this.selectedId === id) await this.loadEvents()
      } finally {
        this.booking = false
      }
    }
  }
}
</script>

<template>
  <ProjectHeader title="Афиша событий" subtitle="Мероприятия и бронирование" />
  <main class="shell layout">
    <section>
      <form class="date-filter panel" @submit.prevent="loadEvents">
        <label class="field">Дата от <input v-model="from" type="date" /></label>
        <label class="field">Дата до <input v-model="to" type="date" :min="from || undefined" /></label>
        <div class="actions">
          <button class="button primary" :disabled="invalidRange || loading">Найти</button>
          <button class="button secondary" type="button" @click="reset">Сбросить</button>
        </div>
        <p v-if="invalidRange" class="error">Конечная дата должна быть не раньше начальной</p>
      </form>
      <div class="section-bar"><h2>Ближайшие события</h2><span class="muted">{{ events.length }} событий</span></div>
      <RequestState :loading="loading" :error="error" :empty="!events.length" empty-text="В выбранном диапазоне нет событий" @retry="loadEvents">
        <div class="card-list">
          <EventCard v-for="event in events" :key="event.id" :event="event" :selected="selectedId === event.id" @select="selectedId = $event" />
        </div>
      </RequestState>
    </section>
    <aside v-if="selectedEvent && !error" class="panel event-detail">
      <img :src="selectedEvent.image" alt="" />
      <p class="kicker">{{ formatDate(selectedEvent.date, { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' }) }}</p>
      <h2>{{ selectedEvent.title }}</h2>
      <p class="muted">{{ selectedEvent.description }}</p>
      <div class="availability"><strong>{{ selectedEvent.ticketsCount }}</strong><span>Свободных мест</span></div>
      <button class="button primary" :disabled="booking || !selectedEvent.ticketsCount || loading" @click="register">{{ booking ? 'Бронирование…' : selectedEvent.ticketsCount ? 'Забронировать место' : 'Нет мест' }}</button>
      <p v-if="notice" role="status" class="success">{{ notice }}</p>
      <p v-if="bookingError" role="alert" class="error">{{ bookingError }}</p>
      <p class="muted demo">Демонстрационное бронирование без оплаты</p>
    </aside>
    <aside v-else class="state">Выберите событие из списка</aside>
  </main>
</template>

<style scoped>
.date-filter { margin-bottom: 22px; display: grid; grid-template-columns: 1fr 1fr; gap: 12px }
.date-filter .actions, .date-filter .error { grid-column: 1 / -1 }
.event-detail { display: grid; gap: 12px }
.event-detail img { border-radius: 10px; height: 176px }
.event-detail h2 { margin: 0 }
.availability { display: flex; align-items: center; justify-content: space-between; gap: 12px; border-block: 1px solid var(--line); padding-block: 14px }
.availability strong { font-size: 32px }
.availability span, .demo { font-size: 13px; color: var(--muted) }
</style>
