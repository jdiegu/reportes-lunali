import { defineStore } from "pinia";
import { ref } from "vue";
import { reportsApi } from "../api/axios";

function pad2(n) {
  return String(n).padStart(2, "0");
}

function ymd(date) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function getCurrentMonthRange(baseDate = new Date()) {
  const year = baseDate.getFullYear();
  const month = baseDate.getMonth();
  const first = new Date(year, month, 1);
  const last = new Date(year, month + 1, 0);
  return { from: ymd(first), to: ymd(last) };
}

export const useStatsStore = defineStore("stats", () => {
  const stats = ref(null);
  const loading = ref(false);
  const error = ref(null);
  const range = ref(getCurrentMonthRange());

  async function fetchStats(nextRange) {
    loading.value = true;
    error.value = null;
    try {
      const hasExplicitRange = !!(nextRange && nextRange.from && nextRange.to);
      const params = hasExplicitRange ? { from: nextRange.from, to: nextRange.to } : {};
      const { data } = await reportsApi.stats(params);
      stats.value = data;
      if (data?.range?.from && data?.range?.to) {
        range.value = { from: data.range.from, to: data.range.to };
      } else if (hasExplicitRange) {
        range.value = { from: nextRange.from, to: nextRange.to };
      } else {
        range.value = getCurrentMonthRange();
      }
      return data;
    } catch (err) {
      error.value =
        err.response?.data?.message || "Error al cargar las Estadísticas";
      return null;
    } finally {
      loading.value = false;
    }
  }

  function resetToCurrentMonth() {
    range.value = getCurrentMonthRange();
    return range.value;
  }

  return { stats, loading, error, range, fetchStats, resetToCurrentMonth, getCurrentMonthRange };
});
