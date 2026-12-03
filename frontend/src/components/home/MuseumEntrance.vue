
<script setup>
import { ref, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const opening = ref(false)

let timer

function enter() {
  if (opening.value) return

  opening.value = true

  const reduced = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches

  timer = window.setTimeout(
    () => router.push('/museum'),
    reduced ? 0 : 1700
  )
}

onBeforeUnmount(() => window.clearTimeout(timer))
</script>

<template>
  <section
    class="museum-entry"
    :class="{ opening }"
    aria-label="Entrée du musée"
  >

    <!-- Instruction au-dessus de la porte -->
    <div class="entry-guide" aria-hidden="true">
      <p>Cliquez sur la porte pour entrer</p>

      <svg
        class="entry-arrow"
        viewBox="0 0 32 32"
        width="32"
        height="32"
        fill="none"
      >
        <path
          d="M16 5V27M7 18l9 9 9-9"
          stroke="currentColor"
          stroke-width="2.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </div>

    <!-- Porte royale du musée -->
    <div class="royal-stone">
      <div class="arch-trim">
        <button
          class="royal-door"
          type="button"
          :disabled="opening"
          aria-label="Cliquez sur la porte pour entrer"
          @click="enter"
        >
          <span
            v-for="side in ['left', 'right']"
            :key="side"
            class="door-leaf"
            :class="side"
          >
            <img
              src="/images/home/royal-panel.svg"
              alt=""
              width="180"
              height="480"
              draggable="false"
            />
          </span>
        </button>
      </div>
    </div>

    <!-- Accessibilité -->
    <span class="sr-only" role="status">
      {{ opening ? 'Ouverture du musée…' : '' }}
    </span>

  </section>
</template>
