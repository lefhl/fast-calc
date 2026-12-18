<template>
  <div class="catalog-search">
    <label for="catalog-query">Поиск по каталогу</label>
    <input id="catalog-query" v-model="query" type="search" placeholder="Название товара" />
  </div>
  <p v-if="showsStockStatus && store.stockStatus === 'loading'" role="status">
    Проверяем остатки Сэйсей…
  </p>
  <p v-if="showsStockStatus && store.stockStatus === 'error'" role="status">
    Не удалось обновить остатки Сэйсей.
    <el-button link type="primary" @click="store.refreshStock()">Повторить</el-button>
  </p>
  <div v-if="filteredGoods.length" class="grid">
    <Card
      v-for="item in filteredGoods"
      :key="item.title"
      v-bind="item"
      :model-value="item.count"
      :max-quantity="Math.max(item.count, store.quantityLimit(item))"
      :stock="store.availability(item)"
      :shared-stock="item.stockGroup && item.stockGroup !== 'asparagus' ? store.stock?.total : undefined"
      :classic-stock="usesClassicLimit(item.stockGroup) ? store.stock?.classic : undefined"
      @update:model-value="store.setQuantity(item, $event)"
    />
  </div>
  <p v-else role="status">
    {{ query.trim() ? 'Ничего не найдено. Попробуй другой запрос.' : 'Все товары разобрали.' }}
  </p>

  <!-- <ScrollButton></ScrollButton> -->
</template>

<script setup lang="ts">
import { stockEnabled, usesClassicLimit } from '@/seiseiStock'
import { useGoodsStore } from '@/stores/useGoodsStore'
import type { Good } from '@/types/goods'
import { computed, ref } from 'vue'

import Card from '@/components/Card.vue'
// import ScrollButton from '@/components/ScrollButton.vue'

const goods = defineModel<Good[]>('goods', { required: true })
const query = ref('')
const store = useGoodsStore()
const showsStockStatus = computed(() => stockEnabled && goods.value.some((good) => good.stockGroup))

const normalize = (value: string) =>
  value.toLowerCase().replaceAll('ё', 'е').replaceAll('э', 'е').replace(/(\d)\s+(кг|г(?=\s|$))/gu, '$1$2')

const filteredGoods = computed(() => {
  const terms = normalize(query.value.trim()).split(/\s+/u).filter(Boolean)
  return goods.value.filter((good) => {
    if (store.availability(good)?.remaining === 0) return false
    const { title, weigth } = good
    const kilograms = weigth >= 1000 ? `${weigth / 1000}кг` : ''
    const searchable = normalize(`${title} ${weigth}г ${kilograms}`)
    return terms.every((term) => searchable.includes(term))
  })
})
</script>

<style lang="scss" scoped>
.catalog-search {
  display: grid;
  gap: 4px;
  max-width: 420px;
  margin-bottom: 16px;

  label {
    font-weight: 600;
  }

  input {
    width: 100%;
    min-height: 44px;
    padding-inline: 12px;
    border: 1px solid #668f80;
    border-radius: 8px;
    background: #fff;
    color: #173c34;
    font: inherit;

    &:focus-visible {
      outline: 2px solid #356c5d;
      outline-offset: 2px;
    }
  }
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 250px), 1fr));
  gap: 40px;
}

@media screen and (max-width: 600px) {
  .grid {
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 200px), 1fr));
    gap: 24px;
  }
}
</style>
