<script>
export default {
  props: {
    title: { type: String, required: true },
    subtitle: { type: String, required: true }
  }
}
</script>

<template>
  <header class="project-header">
    <div class="shell project-nav">
      <a class="brand" href="/">Vue<span> / </span>Projects</a>
      <a class="back-link" href="/">← Все проекты</a>
    </div>
  </header>
  <div class="shell project-heading">
    <p class="kicker">{{ subtitle }}</p>
    <h1>{{ title }}</h1>
  </div>
</template>
