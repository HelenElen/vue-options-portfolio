export async function request(path, { method = 'GET', body, signal } = {}) {
  const response = await fetch('/api' + path, {
    method,
    signal,
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body)
  })

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(data?.error || 'Не удалось выполнить запрос')
  }

  if (data === null) throw new Error('Сервер вернул некорректный ответ')

  return data
}

export function errorMessage(error) {
  return error instanceof TypeError ? 'Сервер недоступен. Проверьте подключение и повторите запрос' : error.message
}
