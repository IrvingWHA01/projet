import { defineStore } from 'pinia'
export const useProgressStore = defineStore('progress', { state: () => ({ visited: [] }), actions: { visit(year) { if (!this.visited.includes(year)) this.visited.push(year) } } })
