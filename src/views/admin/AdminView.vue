<template>
  <div class="p-4 sm:p-5 lg:p-6 space-y-4 sm:space-y-5 lg:space-y-6">
    <div class="flex items-start sm:items-center justify-between gap-3">
   <div>
        <h1 class="text-xl sm:text-2xl">Usuarios</h1>
        <p class="text-xs sm:text-sm mt-0.5" style="color: var(--text-muted);">{{ filteredUsers.length }}{{ searchQuery ? ` de ${users.length}` : '' }} registrados</p>
   </div>
      <button @click="refresh" class="btn-secondary text-xs sm:text-sm shrink-0" :disabled="loading">
        <RefreshCw class="w-3.5 h-3.5 sm:w-4 sm:h-4" :class="loading ? 'animate-spin' : ''" />
        <span class="hidden sm:inline">Actualizar</span>
   </button>
  </div>

    <div class="card p-3 sm:p-4">
   <div class="relative">
        <Search class="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4" style="color: var(--text-muted);" />
    <input v-model="searchQuery" type="text" placeholder="Buscar por username o Teléfono..."
        class="input-field pl-10 text-sm" />
   </div>
  </div>

  <div v-if="loading" class="users-grid">
      <div v-for="i in 8" :key="i" class="user-card card p-4 sm:p-5">
    <div class="flex items-center gap-3">
     <div class="skeleton w-14 h-14 rounded-2xl shrink-0"> </div>
     <div class="flex-1 space-y-2 min-w-0">
      <div class="skeleton h-4 w-28 rounded"> </div>
      <div class="skeleton h-3 w-20 rounded"> </div>
     </div>
    </div>
    <div class="mt-4 space-y-2">
     <div class="skeleton h-3 w-full rounded"> </div>
     <div class="skeleton h-9 w-full rounded-xl"> </div>
    </div>
   </div>
  </div>

    <div v-else-if="filteredUsers.length === 0" class="card py-12 sm:py-16 text-center px-4">
      <div class="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4" style="background: var(--rose-lighter);">
        <Users class="w-7 h-7" style="color: var(--rose-primary);" />
   </div>
      <p class="text-sm font-medium" style="color: var(--text-muted);">{{ searchQuery ? 'No se encontraron usuarios' : 'No hay usuarios' }} </p>
      <p v-if="searchQuery" class="text-xs mt-1" style="color: var(--text-muted);">Prueba con otro nombre o Teléfono.</p>
  </div>

  <div v-else class="users-grid">
   <article
     v-for="u in filteredUsers"
        :key="u._id"
     class="user-card card group"
    >
    <div class="user-card-top">
     <div class="flex items-start gap-3 min-w-0">
            <UserAvatar :user="u" :size="56" :rounded="16" class="shrink-0" />
      <div class="min-w-0 flex-1">
       <div class="flex items-center gap-2 min-w-0">
                <p class="text-sm sm:text-[15px] font-semibold truncate" style="color: var(--text-primary);" :title="u.username">{{ u.username }} </p>
       </div>
              <p class="text-[11px] sm:text-xs truncate mt-0.5" style="color: var(--text-muted);" :title="u.phone || 'Sin Teléfono'">
         {{ u.phone || 'Sin Teléfono' }}
       </p>
       <div class="flex items-center gap-1.5 flex-wrap mt-2">
        <span v-if="u.role === 'boss'" class="role-pill role-pill-boss">BOSS</span>
        <span v-else-if="u.role === 'admin'" class="role-pill role-pill-admin">ADMIN</span>
        <span v-else class="role-pill role-pill-user">USUARIO</span>

                <span class="status-pill" :class="u.active === false ? 'status-pill-off' : 'status-pill-on'">
                  <span class="status-dot" :style="{ background: u.active === false ? 'var(--error)' : 'var(--success)' }"> </span>
                  {{ u.active === false ? 'Inactivo' : 'Activo' }}
        </span>
       </div>
      </div>
     </div>
    </div>

    <div class="user-card-meta">
     <div class="meta-item">
      <p class="meta-label">Saldo</p>
            <p class="meta-value" style="color: var(--success);">${{ Number(u.balance || 0).toFixed(2) }} </p>
     </div>
     <div class="meta-item meta-item-right">
      <p class="meta-label">Icon</p>
            <p class="meta-value meta-seed" :title="u.avatarSeed || u.username">{{ (u.avatarSeed || u.username || '') }} </p>
     </div>
    </div>

    <div class="user-card-actions">
          <RouterLink :to="`/app/admin/users/${u._id}`" class="user-card-action no-underline">
      <span>Ver perfil</span>
      <ChevronRight class="w-4 h-4" />
     </RouterLink>
    </div>
   </article>
  </div>
 </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { usersApi } from '../../api/axios'
import { RefreshCw, Search, Users, ChevronRight } from '@lucide/vue'
import UserAvatar from '../../components/ui/UserAvatar.vue'

const loading = ref(true)
const users = ref([])
const searchQuery = ref('')

const filteredUsers = computed(() => {
  if (!searchQuery.value) return users.value
  const q = searchQuery.value.toLowerCase().trim()
  if (!q) return users.value
  return users.value.filter(u =>
   u.username?.toLowerCase().includes(q) ||
   String(u.phone || '').toLowerCase().includes(q)
  )
})

async function refresh() {
  loading.value = true
  try {
   const { data } = await usersApi.list()
    users.value = Array.isArray(data) ? data : []
  } catch {
   users.value = []
  }
  loading.value = false
}

onMounted(refresh)
</script>

<style scoped>
.users-grid {
  display: grid;
  grid-template-columns: repeat(1, minmax(0, 1fr));
  gap: 14px;
}
@media (min-width: 700px) {
  .users-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (min-width: 1180px) {
  .users-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
@media (min-width: 1560px) {
  .users-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
}

.user-card {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
  border: 1px solid var(--border-color);
  background: var(--bg-card);
  transition: transform .18s ease, box-shadow .18s ease, border-color .18s ease;
}
.user-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 28px rgba(0,0,0,0.06);
  border-color: var(--rose-light);
}
.user-card-top { min-width: 0; }

.role-pill,
.status-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 8px;
  border-radius: 999px;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.02em;
  border: 1px solid transparent;
  white-space: nowrap;
}
.role-pill-boss {
  background: var(--rose-gradient);
  color: white;
}
.role-pill-admin {
  background: var(--info-bg);
  color: var(--info);
  border-color: rgba(59,130,246,0.12);
}
.role-pill-user {
  background: var(--bg-surface);
  color: var(--text-muted);
  border-color: var(--border-color);
}
.status-pill-on {
  background: var(--success-bg);
  color: var(--success);
  border-color: rgba(75,181,116,0.15);
}
.status-pill-off {
  background: var(--error-bg);
  color: var(--error);
  border-color: rgba(212,74,74,0.15);
}
.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 999px;
  flex-shrink: 0;
}

.user-card-meta {
  display: grid;
  grid-template-columns: minmax(0, auto) minmax(0, 1fr);
  gap: 12px;
  padding: 12px 0;
  border-top: 1px solid var(--border-color);
  border-bottom: 1px solid var(--border-color);
  align-items: start;
}
.meta-item { min-width: 0; }
.meta-item-right { text-align: right; }
.meta-label {
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--text-muted);
  margin-bottom: 4px;
}
.meta-value {
  font-size: 13px;
  font-weight: 700;
  color: var(--text-primary);
  min-width: 0;
}
.meta-seed {
  font-weight: 500;
  font-size: 11px;
  color: var(--text-secondary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.user-card-actions {
  margin-top: auto;
}
.user-card-action {
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  width: 100%;
  padding: 10px 12px;
  border-radius: 12px;
  border: 1px solid var(--border-color);
  background: var(--bg-surface);
  color: var(--text-secondary);
  font-size: 12px;
  font-weight: 600;
  transition: all .18s ease;
}
.user-card-action:hover {
  color: var(--rose-primary);
  border-color: var(--rose-light);
  background: var(--rose-lighter);
}
</style>
