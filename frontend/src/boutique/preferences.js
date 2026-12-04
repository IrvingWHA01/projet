/**
 * CHRONOS — Boutique : préférences de lecture (gardées d’une visite à l’autre)
 *   texte       0, 1, 2 → 100 %, 115 %, 130 %
 *   epure       lecture épurée : une colonne, l’essentiel, pas d’images décoratives
 *   contraste   contraste renforcé
 *   espacement  lettres, mots et lignes plus espacés (aide à la lecture)
 *   niveau      decouverte | pratique | expert
 * Et la lecture à voix haute (synthèse vocale du navigateur, en français).
 */
import { reactive, ref, watch } from 'vue'

const CLE = 'chronos-boutique-preferences'
const defaut = { texte: 0, epure: false, contraste: false, espacement: false, niveau: 'pratique' }

function lire() {
  try { return { ...defaut, ...JSON.parse(localStorage.getItem(CLE) || '{}') } } catch { return { ...defaut } }
}

export const preferences = reactive(lire())
watch(preferences, v => { try { localStorage.setItem(CLE, JSON.stringify(v)) } catch { /* navigation privée */ } }, { deep: true })

/* ------------------------------ Voix ------------------------------ */

export const voixDispo = typeof window !== 'undefined' && 'speechSynthesis' in window
export const enLecture = ref(false)

export function lireAVoixHaute(texte) {
  if (!voixDispo) return
  arreter()
  const u = new SpeechSynthesisUtterance(texte)
  u.lang = 'fr-FR'
  u.rate = 0.98
  const fr = speechSynthesis.getVoices().find(v => v.lang?.startsWith('fr'))
  if (fr) u.voice = fr
  u.onend = u.onerror = () => { enLecture.value = false }
  enLecture.value = true
  speechSynthesis.speak(u)
}
export function arreter() {
  if (!voixDispo) return
  speechSynthesis.cancel()
  enLecture.value = false
}
