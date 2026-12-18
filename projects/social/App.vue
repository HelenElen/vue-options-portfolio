<script>
import ProjectHeader from '../../shared/components/ProjectHeader.vue'

export default {
  components: { ProjectHeader }
}
</script>

<template>
  <ProjectHeader title="Социальная сеть" subtitle="Публикации и участники" />
  <main class="shell social-layout">
    <aside class="panel social-sidebar">
      <div class="self"><span class="avatar green">А</span><div><strong>Алекс</strong><small>Демопрофиль</small></div></div>
      <nav class="tabs social-tabs" aria-label="Навигация социальной сети">
        <RouterLink class="tab" to="/feed">Лента</RouterLink>
        <RouterLink class="tab" to="/user/demo">Мой профиль</RouterLink>
        <RouterLink class="tab" to="/friends">Участники</RouterLink>
      </nav>
      <p class="muted note">Локальная демонстрация без регистрации пользователей</p>
    </aside>
    <RouterView />
  </main>
</template>

<style>
.social-layout { display: grid; grid-template-columns: 230px minmax(0, 1fr); align-items: start; gap: 20px; padding-bottom: 40px }
.social-sidebar { padding: 18px }
.self { display: flex; align-items: center; gap: 10px; padding-bottom: 20px }
.self small { display: block; color: var(--muted); font-size: 12px }
.avatar { display: inline-grid; place-items: center; width: 44px; height: 44px; flex-shrink: 0; border-radius: 50%; background: #e4eee8; color: #305c44; font-weight: 700 }
.avatar.violet { background: #eae2f4; color: #684e85 }
.avatar.blue { background: #e1e9f4; color: #425f91 }
.social-tabs { display: grid }
.social-tabs a { width: 100% }
.note { font-size: 12px; margin-top: 20px }
@media (max-width: 720px) {
  .social-layout { grid-template-columns: 1fr }
  .social-tabs { display: flex }
  .social-tabs a { width: auto }
  .self { padding-bottom: 12px }
  .note { margin-top: 10px }
}
</style>
