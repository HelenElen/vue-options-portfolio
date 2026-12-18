const day = 86400000

export function createSeed(now = Date.now()) {
  const events = [
    ['Дизайн веб-интерфейсов', 'Проектирование интерфейса, работа с сеткой и создание прототипа', 'web-design', 3, 10],
    ['Акварельная мастерская', 'Знакомство с техниками акварели и создание собственной композиции', 'brushes-watercolor', 6, 8],
    ['Практикум по программированию', 'Решение задач и создание небольшого приложения', 'python-project', 12, 12],
    ['Кулинарный мастер-класс', 'Практическое занятие по приготовлению суши и роллов', 'learning-to-make-sushi', 22, 6],
    ['Короткометражное кино', 'Работа над сценарием и основы монтажа', 'man-filming', 35, 10],
    ['Музыкальная лаборатория', 'Основы записи звука в студии', 'records-studio', 42, 0]
  ]

  return {
    products: [
      { id: 'p1', title: 'Беспроводные наушники', description: 'Полный комплект, чехол и кабель', category: 'Техника', price: 12500, asNew: false, isMine: false },
      { id: 'p2', title: 'Кофемашина', description: 'Автоматическое приготовление кофе, исправное состояние', category: 'Для дома', price: 18900, asNew: false, isMine: true },
      { id: 'p3', title: 'Беговые кроссовки', description: 'Новые, размер 38', category: 'Одежда', price: 5200, asNew: true, isMine: false },
      { id: 'p4', title: 'Компактная колонка', description: 'Bluetooth, зарядный кабель в комплекте', category: 'Техника', price: 3900, asNew: false, isMine: true },
      { id: 'p5', title: 'Настольная лампа', description: 'Регулируемая яркость и температура света', category: 'Для дома', price: 2500, asNew: true, isMine: false },
      { id: 'p6', title: 'Джинсовая куртка', description: 'Прямой крой, размер M', category: 'Одежда', price: 3400, asNew: false, isMine: false }
    ].map((item, index) => ({ ...item, createdAt: new Date(now - index * day).toISOString() })),
    events: events.map(([title, description, image, offset, ticketsCount], index) => ({
      id: 'e' + (index + 1), title, description, image: '/event-images/' + image + '.webp',
      date: new Date(now + offset * day).toISOString(), ticketsCount
    })),
    users: [
      { id: 'u1', username: 'demo', name: 'Алекс', role: 'Frontend-разработчик', info: 'Интересуюсь компонентными интерфейсами и веб-приложениями', initials: 'А', color: 'green' },
      { id: 'u2', username: 'mira', name: 'Мира', role: 'Дизайнер интерфейсов', info: 'Работаю с дизайн-системами и прототипами', initials: 'М', color: 'violet' },
      { id: 'u3', username: 'nikita', name: 'Никита', role: 'Разработчик', info: 'Люблю автоматизацию и JavaScript', initials: 'Н', color: 'blue' }
    ],
    posts: [
      { id: 'post1', authorId: 'u2', content: 'Сегодня завершила исследование навигации в небольшом приложении. Особенно интересно было сравнивать разные состояния интерфейса.', createdAt: new Date(now - 3600000).toISOString() },
      { id: 'post2', authorId: 'u3', content: 'Разделил сетевой слой и компоненты в своём проекте. Теперь проще проверять ошибки и повторные запросы.', createdAt: new Date(now - 7200000).toISOString() },
      { id: 'post3', authorId: 'u1', content: 'Экспериментирую с Options API, чтобы лучше понимать жизненный цикл компонентов.', createdAt: new Date(now - day).toISOString() }
    ],
    messages: []
  }
}
