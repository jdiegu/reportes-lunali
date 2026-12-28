<template>
  <div class="max-w-2xl mx-auto p-4 sm:p-5 lg:p-6 space-y-5 sm:space-y-6">
  <div>
      <h1 class="text-xl sm:text-2xl">Mi perfil</h1>
      <p class="text-xs sm:text-sm mt-0.5" style="color: var(--text-muted);">Administra tu información personal</p>
  </div>

  <div class="card overflow-hidden">
      <div class="p-5 sm:p-6 border-b" :style="{ borderColor: 'var(--border-color)', background: 'var(--bg-surface)' }">
    <div class="flex items-center gap-4">
     <div class="shrink-0">
            <UserAvatar :user="previewUser" :size="72" :rounded="999" ring />
     </div>
     <div class="flex-1 min-w-0">
            <p class="text-lg sm:text-xl font-semibold truncate" style="color: var(--text-primary);">{{ authStore.user?.username }} </p>
            <p class="text-xs mt-0.5" style="color: var(--text-muted);">{{ roleLabel }} </p>
            <p class="text-[11px] mt-2 truncate" style="color: var(--text-muted);">Avatar actual basado en tu semilla o tu usuario.</p>
     </div>
    </div>
   </div>

      <div class="p-5 sm:p-6 space-y-5">
    <div>
          <p class="text-sm font-semibold mb-3 flex items-center gap-2" style="color: var(--text-primary);">
            <Phone class="w-4 h-4" style="color: var(--rose-primary);" />
       Datos personales
     </p>
     <div class="space-y-4">
      <div>
       <label class="input-label">Teléfono</label>
       <input v-model="form.phone" type="tel" class="input-field" placeholder="+54 11 1234-5678" />
      </div>
      <div>
       <label class="input-label">Avatar (personalizacion) </label>
       <div class="avatar-editor">
        <div class="avatar-editor-preview">
                  <UserAvatar :user="previewUser" :size="88" :rounded="999" ring />
         <p class="avatar-editor-caption">Vista previa</p>
        </div>
        <div class="avatar-editor-body">
                  <input v-model="form.avatarSeed" type="text" class="input-field" :placeholder="`Por defecto: ${authStore.user?.username || ''}`" maxlength="80" />
         <div class="avatar-editor-actions">
          <button type="button" class="avatar-random-btn" @click="randomizeAvatar">
           <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"> <path stroke-linecap="round" stroke-linejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/> </svg>
            Generar aleatorio
          </button>
          <button type="button" class="avatar-reset-btn" @click="form.avatarSeed = ''">usar mi usuario</button>
         </div>
                  <p class="text-[10px] leading-relaxed" style="color: var(--text-muted);">Escribe cualquier texto para generar tu avatar. La vista previa cambia al instante. No se guarda hasta que presiones «Guardar cambios».</p>
        </div>
       </div>
      </div>
     </div>
    </div>

        <div class="border-t pt-5" :style="{ borderColor: 'var(--border-color)' }">
          <p class="text-sm font-semibold mb-3 flex items-center gap-2" style="color: var(--text-primary);">
            <Lock class="w-4 h-4" style="color: var(--rose-primary);" />
       Cambiar Contraseña
     </p>
     <div class="space-y-3">
      <div>
       <label class="input-label">Contraseña actual</label>
       <input v-model="form.currentPassword" type="password" class="input-field" placeholder="Tu Contraseña actual" />
      </div>
      <div>
       <label class="input-label">Nueva Contraseña</label>
       <input v-model="form.newPassword" type="password" class="input-field" placeholder="mínimo 6 caracteres" />
      </div>
      <div>
       <label class="input-label">Confirmar nueva Contraseña</label>
       <input v-model="form.confirmPassword" type="password" class="input-field" placeholder="Repite la Contraseña" />
      </div>
     </div>
    </div>

    <div v-if="msg" class="rounded-lg border px-4 py-3 text-sm"
             :style="{
               borderColor: success ? 'rgba(75,181,116,0.25)' : 'rgba(212,74,74,0.25)',
               background: success ? 'var(--success-bg)' : 'var(--error-bg)',
               color: success ? 'var(--success)' : 'var(--error)',
       }">{{ msg }} </div>

    <div class="flex justify-end pt-1">
          <button @click="saveProfile" :disabled="saving" class="btn-primary">
      <Loader2 v-if="saving" class="w-4 h-4 animate-spin" />
      <span v-if="saving">Guardando...</span>
      <span v-else>Guardar cambios</span>
     </button>
    </div>
   </div>
  </div>

    <BalanceMovementsCard :userId="authStore.user?._id" />
 </div>
</template>

<script setup>
import { reactive, computed, ref } from 'vue'
import { useAuthStore } from '../../store/auth'
import { useToastStore } from '../../store/toast'
import UserAvatar from '../../components/ui/UserAvatar.vue'
import { usersApi } from '../../api/axios'
import { STORAGE_KEYS } from '../../config/constants'
import { Phone, Lock, Loader2 } from '@lucide/vue'
import BalanceMovementsCard from '../../components/balance/BalanceMovementsCard.vue'
import { generateRandomAvatarSeed } from '../../utils/avatar'

const authStore = useAuthStore()
const toast = useToastStore()

const saving = ref(false)
const msg = ref('')
const success = ref(false)

const roleLabel = computed(() => {
  if (authStore.user?.role === 'boss') return 'Super Admin'
  if (authStore.user?.role === 'admin') return 'Administrador'
  return 'Usuario'
})

const form = reactive({
  phone: authStore.user?.phone || '',
  avatarSeed: authStore.user?.avatarSeed || '',
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
})

const previewUser = computed(() => ({
 ...(authStore.user || {}),
  avatarSeed: form.avatarSeed,
}))

function randomizeAvatar() {
  form.avatarSeed = generateRandomAvatarSeed(authStore.user?.username || 'user')
}

async function saveProfile() {
  msg.value = ''
  success.value = false

  if (form.newPassword && form.newPassword !== form.confirmPassword) {
   msg.value = 'Las Contraseñas no coinciden'
   return
  }
  if (form.newPassword && form.newPassword.length  < 6) {
   msg.value = 'La Contraseña debe tener al menos 6 caracteres'
   return
  }
  if (form.newPassword && !form.currentPassword) {
   msg.value = 'Debes ingresar tu Contraseña actual para cambiarla'
   return
  }

  saving.value = true
  try {
    const payload = { phone: form.phone, avatarSeed: form.avatarSeed }
   if (form.newPassword) {
    payload.currentPassword = form.currentPassword
    payload.newPassword = form.newPassword
   }
   const { data } = await usersApi.updateOwn(payload)

   // Actualizar store/localStorage para que nav/sidebar/perfil reflejen el cambio sin cerrar sesión.
   const nextUser = { ...(authStore.user || {}), ...(data || {}) }
   if (!nextUser.avatarSeed) nextUser.avatarSeed = nextUser.username || ''
   authStore.user = nextUser
   localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(nextUser))

    form.avatarSeed = nextUser.avatarSeed === nextUser.username && !form.avatarSeed.trim() ? '' : (nextUser.avatarSeed || '')
   form.currentPassword = ''
   form.newPassword = ''
   form.confirmPassword = ''
   msg.value = 'Perfil actualizado correctamente'
   success.value = true
   toast.success('Perfil', 'Datos actualizados correctamente')
  } catch (e) {
   msg.value = e.response?.data?.message || 'Error al guardar'
   success.value = false
  } finally {
   saving.value = false
  }
}
</script>

<style scoped>
.avatar-editor {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  padding: 14px;
  border-radius: 16px;
  border: 1px solid var(--border-color);
  background: var(--bg-surface);
}
.avatar-editor-preview {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}
.avatar-editor-caption {
  font-size: 10px;
  color: var(--text-muted);
}
.avatar-editor-body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.avatar-editor-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.avatar-random-btn,
.avatar-reset-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  border-radius: 10px;
  border: 1px solid var(--border-color);
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  transition: all .18s ease;
}
.avatar-random-btn {
  background: var(--bg-card);
  color: var(--text-secondary);
}
.avatar-random-btn:hover {
  border-color: var(--rose-primary);
  color: var(--rose-primary);
  background: var(--rose-lighter);
}
.avatar-reset-btn {
  background: transparent;
  color: var(--text-muted);
}
.avatar-reset-btn:hover {
  color: var(--text-primary);
  background: var(--bg-card);
}
@media (max-width: 560px) {
  .avatar-editor { flex-direction: column; }
  .avatar-editor-preview { width: 100%; }
}
</style>
