<script>
export default {
  data() {
    return {
      projects: [
        { id: 'marketplace', name: 'Объявления', type: 'Каталог и управление данными', description: 'Поиск по названию, категории, сортировка, создание и редактирование собственных объявлений', skills: ['REST API', 'CRUD', 'v-model', 'props / emit'], detail: 'Работа с формами и серверной фильтрацией', visual: 'market' },
        { id: 'events', name: 'События', type: 'Афиша и бронирование', description: 'Фильтрация по датам, карточки мероприятий, бронирование мест с проверкой остатка на сервере', skills: ['computed', 'watch', 'REST API', 'Date'], detail: 'Согласованность состояния и работа с датами', visual: 'events' },
        { id: 'social', name: 'Социальная сеть', type: 'Маршрутизация и связи данных', description: 'Лента публикаций, список участников, динамические профили и создание постов от демопользователя', skills: ['Vue Router', 'Route params', 'REST API', 'watch'], detail: 'Маршруты, производные данные и асинхронность', visual: 'social' },
        { id: 'chat', name: 'Чат', type: 'Обмен сообщениями', description: 'Общая комната, история, получение сообщений без перезагрузки и восстановление соединения', skills: ['Socket.IO', 'Lifecycle hooks', 'Events', 'Forms'], detail: 'Управление соединением и подписками', visual: 'chat' }
      ]
    }
  }
}
</script>

<template>
  <header class="project-header">
    <div class="shell project-nav">
      <a class="brand" href="/">Vue<span> / </span>Projects</a>
      <a href="https://github.com/HelenElen" target="_blank" rel="noopener noreferrer" class="back-link">GitHub ↗</a>
    </div>
  </header>
  <main class="shell">
    <section class="portfolio-intro">
      <div>
        <p class="kicker">Vue 3 · Options API</p>
        <h1>Проекты на Vue.js</h1>
        <p class="intro-text">Четыре самостоятельных приложения, в которых используются разные подходы к управлению состоянием, взаимодействию с сервером и организации компонентов</p>
      </div>
      <div class="run-note">
        <h2>Локальный запуск</h2>
        <p>Node.js 22.12+ или 24</p>
        <pre>npm ci
npm run check
npm start</pre>
        <p>Открыть <a href="http://localhost:3005">localhost:3005</a></p>
        <p>Сервер хранит демоданные локально, без внешней базы и авторизации</p>
      </div>
    </section>
    <section class="project-grid" aria-label="Приложения">
      <article v-for="project in projects" :key="project.id" class="project-card">
        <div :class="['project-visual', project.visual]" aria-hidden="true">
          <div class="mini-window">
            <div class="mini-toolbar"><span></span><span></span><span></span></div>
            <div v-if="project.id === 'marketplace'" class="mini-market"><div v-for="n in 3" :key="n"><i></i><b></b><small></small></div></div>
            <div v-else-if="project.id === 'events'" class="mini-events"><div v-for="n in 3" :key="n"><i>{{ n + 18 }}</i><b></b></div></div>
            <div v-else-if="project.id === 'social'" class="mini-social"><i></i><div><b></b><small></small><small></small></div></div>
            <div v-else class="mini-chat"><span></span><span></span><span></span></div>
          </div>
        </div>
        <div class="project-card-body">
          <p class="kicker">{{ project.type }}</p>
          <h2>{{ project.name }}</h2>
          <p>{{ project.description }}</p>
          <ul class="tags"><li v-for="skill in project.skills" :key="skill">{{ skill }}</li></ul>
          <p class="case-detail">{{ project.detail }}</p>
          <a class="button primary" :href="'/projects/' + project.id + '/'">Открыть проект <span aria-hidden="true">↗</span></a>
        </div>
      </article>
    </section>
  </main>
  <footer class="shell footer">Елена · Vue.js · <a href="https://github.com/HelenElen">HelenElen</a></footer>
</template>
