import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { createSeed } from './seed.js'

export function createStore(file = null) {
  let state = file && existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : createSeed()

  function save() {
    if (!file) return
    mkdirSync(dirname(file), { recursive: true })
    const temporary = file + '.tmp'
    writeFileSync(temporary, JSON.stringify(state, null, 2))
    renameSync(temporary, file)
  }

  return {
    get data() {
      return state
    },
    update(mutator) {
      const previous = state
      state = structuredClone(state)
      try {
        const result = mutator(state)
        save()
        return result
      } catch (error) {
        state = previous
        throw error
      }
    }
  }
}
