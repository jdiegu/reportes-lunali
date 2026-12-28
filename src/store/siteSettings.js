import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { siteSettingsApi } from '../api/axios'

export const useSiteSettingsStore = defineStore('siteSettings', () => {
  const settings = ref(null)
  const loading = ref(false)

  const restrictAccess = computed(() => settings.value?.restrictAccess ?? false)
  const siteClosed = computed(() => settings.value?.siteClosed ?? false)
  const closureReason = computed(() => settings.value?.closureReason ?? '')
  const closureMode = computed(() => settings.value?.closureMode ?? 'manual')
  const scheduledCloseAt = computed(() => settings.value?.scheduledCloseAt ?? null)
  const scheduledOpenAt = computed(() => settings.value?.scheduledOpenAt ?? null)
  const recurringDays = computed(() => settings.value?.recurringDays ?? [])
  const allowedRoles = computed(() => settings.value?.allowedRoles ?? ['admin', 'boss'])
  const weeklyScheduleEnabled = computed(() => settings.value?.weeklyScheduleEnabled ?? false)
  const reportsReception = computed(() => settings.value?.reportsReception ?? null)

  function isReceptionEffectivelyClosed() {
    if (settings.value?.reportsReception) return settings.value.reportsReception.closed === true
    if (!settings.value) return false
    const s = settings.value
    const manual = s.siteClosed === true && s.closureMode === 'manual'
    const scheduledRange = (() => {
      if (s.siteClosed !== true || s.closureMode !== 'scheduled') return false
      const now = Date.now()
      const closeAt = s.scheduledCloseAt ? new Date(s.scheduledCloseAt).getTime() : 0
      const openAt = s.scheduledOpenAt ? new Date(s.scheduledOpenAt).getTime() : Infinity
      return now >= closeAt && now < openAt
    })()
    const days = Array.isArray(s.recurringDays) ? s.recurringDays : []
    const weeklyEnabled = s.weeklyScheduleEnabled === true || (s.siteClosed === true && s.closureMode === 'recurring')
    const weekly = weeklyEnabled && days.length > 0 && days.includes(new Date().getDay())
    return manual || scheduledRange || weekly
  }

  function canUserCreateReports(userRole) {
    if (settings.value?.reportsReception) {
      const rr = settings.value.reportsReception
      if (rr.closedForRole === false && rr.closed === false) return true
      if (rr.closedForRole === true) return false
      const roles = rr.allowedRoles || settings.value?.allowedRoles || ['admin', 'boss']
      return !rr.closed || roles.includes(userRole)
    }
    if (!isReceptionEffectivelyClosed()) return true
    const roles = settings.value?.allowedRoles ?? ['admin', 'boss']
    return roles.includes(userRole)
  }

  function closureReasons() {
    const rr = settings.value?.reportsReception
    if (rr?.reasons) return rr.reasons
    if (!settings.value) return []
    const s = settings.value
    const out = []
    if (s.siteClosed === true && s.closureMode === 'manual') out.push('manual')
    if (s.siteClosed === true && s.closureMode === 'scheduled') out.push('scheduled_range')
    const days = Array.isArray(s.recurringDays) ? s.recurringDays : []
    const weeklyEnabled = s.weeklyScheduleEnabled === true || (s.siteClosed === true && s.closureMode === 'recurring')
    if (weeklyEnabled && days.length > 0 && days.includes(new Date().getDay())) out.push('weekly')
    return out
  }

  async function fetchStatus() {
    try {
      const { data } = await siteSettingsApi.status()
      settings.value = { ...(settings.value || {}), ...data }
    } catch {
      settings.value = { restrictAccess: false, allowedRoles: ['admin', 'boss'], siteClosed: false, weeklyScheduleEnabled: false, recurringDays: [] }
    }
  }

  async function fetchSettings() {
    loading.value = true
    try {
      const { data } = await siteSettingsApi.get()
      settings.value = data
    } catch {
      settings.value = { restrictAccess: false, allowedRoles: ['admin', 'boss'], siteClosed: false, weeklyScheduleEnabled: false, recurringDays: [] }
    } finally {
      loading.value = false
    }
  }

  async function updateSettings(payload) {
    const { data } = await siteSettingsApi.update(payload)
    settings.value = data
    return data
  }

  return {
    settings,
    loading,
    restrictAccess,
    siteClosed,
    closureReason,
    closureMode,
    scheduledCloseAt,
    scheduledOpenAt,
    recurringDays,
    allowedRoles,
    weeklyScheduleEnabled,
    reportsReception,
    isReceptionEffectivelyClosed,
    canUserCreateReports,
    closureReasons,
    fetchStatus,
    fetchSettings,
    updateSettings,
  }
})
