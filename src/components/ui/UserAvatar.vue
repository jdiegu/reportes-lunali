<template>
 <div
   class="user-avatar"
    :class="{ 'user-avatar-ring': ring }"
    :style="containerStyle"
    :title="title || displayName"
  >
  <img
    v-if="avatarUrl && !imgError"
      :key="avatarUrl"
      :src="avatarUrl"
      :alt="`Avatar de ${displayName}`"
    class="user-avatar-img"
    loading="eager"
    decoding="async"
    referrerpolicy="no-referrer"
   @error="onImgError"
   @load="imgError = false"
   />
    <span v-else class="user-avatar-fallback" :style="fallbackStyle">{{ initial }} </span>
 </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { buildAvatarUrl, getAvatarSeed } from '../../utils/avatar'

const props = defineProps({
  user: { type: Object, default: null },
  seed: { type: String, default: '' },
  name: { type: String, default: '' },
  username: { type: String, default: '' },
  size: { type: [Number, String], default: 40 },
  rounded: { type: [Number, String], default: 12 },
  ring: { type: Boolean, default: false },
  title: { type: String, default: '' },
})

const imgError = ref(false)

const displayName = computed(() => props.name || props.user?.name || props.username || props.user?.username || 'Usuario')
const resolvedSeed = computed(() => {
  if (props.seed && String(props.seed).trim()) return String(props.seed).trim()
  const u = props.user || { username: props.username, name: props.name, avatarSeed: props.user?.avatarSeed }
  return getAvatarSeed(u)
})

const avatarUrl = computed(() => {
  const seed = resolvedSeed.value
  if (!seed) return ''
  return buildAvatarUrl(seed, { size: 128, radius: 50, backgroundColor: 'ffd5dc' })
})

watch(avatarUrl, () => { imgError.value = false })

function onImgError() {
  imgError.value = true
}

const initial = computed(() => (displayName.value || '').trim().charAt(0).toUpperCase() || '')

const sizePx = computed(() => {
  const n = Number(props.size)
  return Number.isFinite(n) ? `${n}px` : String(props.size)
})

const radiusPx = computed(() => {
  const n = Number(props.rounded)
  return Number.isFinite(n) ? `${n}px` : String(props.rounded)
})

const containerStyle = computed(() => ({
  width: sizePx.value,
  height: sizePx.value,
  minWidth: sizePx.value,
  borderRadius: radiusPx.value,
}))

const fallbackStyle = computed(() => ({
  fontSize: `calc(${sizePx.value} * 0.42)`,
}))
</script>

<style scoped>
.user-avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  background: linear-gradient(180deg, #fff7f9 0%, #ffe9ee 100%);
  color: #fff;
  flex-shrink: 0;
  vertical-align: middle;
  border: 1px solid var(--border-color);
}
.user-avatar-ring {
  box-shadow: 0 0 0 2px var(--bg-card), 0 0 0 4px var(--rose-light);
}
.user-avatar-img {
  width: 100%;
  height: 100%;
  display: block;
  object-fit: cover;
}
.user-avatar-fallback {
  font-weight: 700;
  line-height: 1;
  color: var(--rose-primary);
  user-select: none;
}
</style>
