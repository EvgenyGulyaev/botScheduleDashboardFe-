<template>
  <section class="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-10">
    <div class="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
      <div class="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-950 text-2xl">
        🔒
      </div>
      <h1 class="mt-6 text-2xl font-black text-slate-950">Доступ еще не выдан</h1>
      <p class="mt-3 text-sm leading-6 text-slate-600">
        Аккаунт создан, но приложения пока закрыты. Администратор увидит пользователя в списке и
        назначит нужные права.
      </p>
      <button
        type="button"
        class="mt-6 rounded-2xl bg-slate-950 px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-800"
        @click="logout"
      >
        Выйти
      </button>
    </div>
  </section>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth.js'

const router = useRouter()
const authStore = useAuthStore()

const logout = () => {
  authStore.logout()
  router.push('/login')
}
</script>
