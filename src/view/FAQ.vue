<template>
  <div>
    <el-collapse v-model="activeNames" class="faq">
      <!-- <el-collapse-item
        v-for="item in items"
        :title="item.title"
        :key="item.title"
        :name="item.title"
      >
        {{ item.content }}
      </el-collapse-item> -->
      <el-collapse-item title="Где и когда можно забрать заказ?" name="1">
        <p>Забрать заказ можно на Вегскладе в часы работы</p>
        <p>
          Адрес:
          <a
            href="https://2gis.ru/spb/firm/70000001103183064"
            class="local-accent-link"
            target="_blank"
            >Набережная реки Монастырки, 5В</a
          >
        </p>
        <p>
          <a href="https://t.me/VegSklad" class="local-accent-link" target="_blank"
            >Группа в Телеграм</a
          >
        </p>
        <p>График работы сб и вс с 13:00 до 21:00 раз в две недели (19-20.09, 03-04.10 и т.д.)</p>
        <figure class="warehouse-route">
          <figcaption>Как пройти до Вегсклада</figcaption>
          <video controls playsinline preload="none" aria-label="Как пройти до Вегсклада">
            <source :src="warehouseRouteVideo" type="video/mp4" />
            <a :href="warehouseRouteVideo" class="local-accent-link">Открыть видео</a>
          </video>
        </figure>
      </el-collapse-item>
      <el-collapse-item title="Как оставить заказ?" name="2">
        <p>
          Заказы принимаются после объявления закупки в чатах. Обычно сообщение с информацией о
          закупке закрепляется и имеет четкие временные границы (сбор заказов ДО и момент прибытия
          груза)
        </p>

        <p>
          Заказы принимаются в
          <a href="https://t.me/+CLXwSCIUXdExOTky" class="local-accent-link" target="_blank"
            >чате</a
          >
          в Телеграм, а также в
          <a
            href="https://vk.me/join/fGVPP8YxaV9C1uRxxicE65eRdcfE9sOdYKo="
            class="local-accent-link"
            target="_blank"
            >чате</a
          >
          ВК
        </p>
      </el-collapse-item>
      <el-collapse-item title="Алгоритм действий после объявления закупки" name="3">
        <ol>
          <li>- Отправляете в чат ваш заказ</li>
          <li>- Дожидаетесь, пока он не будет внесён в таблицу</li>
          <li>- Проверяете заказ в таблице, сверяетесь с суммой в таблице и переводите деньги</li>
          <li>- Забираете заказ после анонса раздачи</li>
        </ol>
      </el-collapse-item>
    </el-collapse>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const warehouseRouteVideo = `${import.meta.env.BASE_URL}vegsklad-road.mp4`

const activeNames = ref(['1', '2', '3'])
</script>

<style scoped>
.faq {
  margin-top: 16px;
}

.faq :deep(.el-collapse-item__header),
.faq :deep(.el-collapse-item__content) {
  padding-inline: clamp(12px, 2.5vw, 24px);
}

.faq :deep(.el-collapse-item__header) {
  height: auto;
  min-height: var(--el-collapse-header-height, 48px);
  padding-block: 10px;
  line-height: 1.4;
  text-align: left;
}

.faq :deep(.el-collapse-item__arrow) {
  flex-shrink: 0;
}

.faq ol {
  list-style: none;
}

.faq p + p {
  margin-top: 6px;
}
.warehouse-route {
  display: grid;
  gap: 8px;
  margin: 16px 0 0;
  max-width: 560px;
}

.warehouse-route figcaption {
  font-weight: 600;
}

.warehouse-route video {
  display: block;
  width: 100%;
  max-height: 65vh;
  border-radius: 8px;
  background: #173c33;
}
</style>
