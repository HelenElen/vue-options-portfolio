<script>
import { io } from 'socket.io-client'
import { markRaw } from 'vue'
import ProjectHeader from '../../shared/components/ProjectHeader.vue'
import ChatMessage from './components/ChatMessage.vue'

export default {
  components: { ProjectHeader, ChatMessage },
  data() {
    return {
      username: '',
      text: '',
      messages: [],
      ownIds: [],
      socket: null,
      joined: false,
      online: false,
      joining: false,
      sending: false,
      error: ''
    }
  },
  mounted() {
    this.socket = markRaw(io({ autoConnect: false }))
    this.socket.on('connect', this.handleConnect)
    this.socket.on('disconnect', this.handleDisconnect)
    this.socket.on('connect_error', this.handleError)
    this.socket.on('message:new', this.receiveMessage)
  },
  beforeUnmount() {
    if (!this.socket) return
    this.socket.off('connect', this.handleConnect)
    this.socket.off('disconnect', this.handleDisconnect)
    this.socket.off('connect_error', this.handleError)
    this.socket.off('message:new', this.receiveMessage)
    this.socket.disconnect()
  },
  methods: {
    join() {
      if (this.joining || !this.username.trim()) return
      this.username = this.username.trim()
      this.error = ''
      this.joining = true
      if (this.socket.connected) this.handleConnect()
      else this.socket.connect()
    },
    handleConnect() {
      if (!this.joining && !this.joined) return
      const connectionId = this.socket.id
      this.joining = true
      this.socket.timeout(5000).emit('join', this.username, (timeout, response) => {
        if (this.socket.id !== connectionId) return
        this.joining = false
        if (timeout || response?.error) {
          this.error = response?.error || 'Сервер не ответил'
          this.online = false
          return
        }
        if (!this.ownIds.includes(this.socket.id)) this.ownIds.push(this.socket.id)
        const unique = new Map()
        for (const message of [...response.messages, ...this.messages]) unique.set(message.id, message)
        this.messages = [...unique.values()].sort((a, b) => a.createdAt.localeCompare(b.createdAt)).slice(-100)
        this.joined = true
        this.online = true
        this.error = ''
        this.scrollToBottom()
      })
    },
    handleDisconnect() {
      this.online = false
      this.joining = false
      this.sending = false
    },
    handleError() {
      this.joining = false
      this.online = false
      this.error = 'Не удалось подключиться к серверу'
    },
    receiveMessage(message) {
      if (!this.messages.some(item => item.id === message.id)) {
        this.messages.push(message)
        this.messages = this.messages.slice(-100)
        this.scrollToBottom()
      }
    },
    send() {
      if (!this.online || this.sending || !this.text.trim()) return
      this.sending = true
      this.error = ''
      const text = this.text
      const connectionId = this.socket.id
      this.socket.timeout(5000).emit('message:send', text, (timeout, response) => {
        if (this.socket.id !== connectionId) return
        this.sending = false
        if (timeout || response?.error) {
          this.error = response?.error || 'Не удалось подтвердить отправку'
          return
        }
        if (this.text === text) this.text = ''
      })
    },
    leave() {
      this.socket.emit('leave')
      this.socket.disconnect()
      this.joined = false
      this.joining = false
      this.online = false
      this.sending = false
      this.messages = []
      this.ownIds = []
      this.text = ''
      this.error = ''
    },
    scrollToBottom() {
      this.$nextTick(() => {
        if (this.$refs.messages) this.$refs.messages.scrollTop = this.$refs.messages.scrollHeight
      })
    }
  }
}
</script>

<template>
  <ProjectHeader title="Чат" subtitle="Сообщения в реальном времени" />
  <main class="shell chat-layout">
    <section v-if="!joined" class="panel join-panel">
      <h2>Вход в общую комнату</h2>
      <p class="muted">Откройте чат в двух вкладках под разными именами, чтобы проверить обмен сообщениями</p>
      <form class="form-grid" @submit.prevent="join">
        <label class="field">Имя <input v-model.trim="username" required maxlength="30" :disabled="joining" placeholder="Ваше имя" /></label>
        <button class="button primary" :disabled="joining || !username">{{ joining ? 'Подключение…' : 'Войти в чат' }}</button>
        <p v-if="error" class="error" role="alert">{{ error }}</p>
      </form>
      <p class="muted demo">Локальный деморежим, сообщения видят все участники комнаты</p>
    </section>
    <section v-else class="panel chat-panel">
      <div class="section-bar chat-heading">
        <div><h2>Общая комната</h2><span :class="{ success: online, error: !online }" role="status">{{ online ? '● В сети' : '○ Переподключение' }}</span></div>
        <div class="actions">
          <button v-if="!online && !joining" class="button secondary" @click="join">Повторить</button>
          <button class="button secondary" @click="leave">Выйти</button>
        </div>
      </div>
      <div ref="messages" class="messages" role="log" aria-live="polite">
        <p v-if="!messages.length" class="muted empty-message">Сообщений пока нет</p>
        <ChatMessage v-for="message in messages" :key="message.id" :message="message" :own="ownIds.includes(message.senderId)" />
      </div>
      <p v-if="error" class="error" role="alert">{{ error }}</p>
      <form class="send-form" @submit.prevent="send">
        <label class="field">Сообщение <input v-model="text" required maxlength="1000" :disabled="!online" placeholder="Написать сообщение" /></label>
        <button class="button primary" :disabled="!online || sending || !text.trim()">{{ sending ? 'Отправка…' : 'Отправить' }}</button>
      </form>
    </section>
  </main>
</template>

<style scoped>
.chat-layout { padding-bottom: 40px }
.join-panel { max-width: 440px; margin: 0 auto; display: grid; gap: 15px }
.join-panel h2 { margin: 0 }
.demo { font-size: 12px }
.chat-panel { max-width: 780px; margin: 0 auto }
.chat-heading { border-bottom: 1px solid var(--line); padding-bottom: 15px; margin-bottom: 0 }
.chat-heading h2 { margin: 0 0 4px }
.chat-heading span { font-size: 13px }
.messages { display: flex; flex-direction: column; min-height: 240px; height: min(52vh, 500px); overflow-y: auto; gap: 10px; padding: 20px 4px }
.empty-message { align-self: center; margin: auto }
.send-form { display: flex; align-items: flex-end; gap: 10px; border-top: 1px solid var(--line); padding-top: 15px }
.send-form .field { flex: 1 }
@media (max-width: 450px) { .send-form { flex-wrap: wrap } .send-form .field { flex-basis: 100% } }
</style>
