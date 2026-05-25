<script setup lang="ts">
import { RouterView } from 'vue-router'
</script>

<template>
  <div class="app-shell">
    <header class="topbar">
      <div class="brand">
        <button class="apps-button" type="button" aria-label="Ứng dụng">
          <span v-for="item in 9" :key="item"></span>
        </button>
        <strong>VIỆN HÀN LÂM</strong>
      </div>

      <div class="account">
        <button class="bell" type="button" aria-label="Thông báo">⌁</button>
        <span class="avatar">NA</span>
        <div>
          <strong>Nguyễn Văn A</strong>
          <small>HC Ban HTQT</small>
        </div>
        <span>⌄</span>
      </div>
    </header>

    <div class="layout">
      <aside class="sidebar" aria-label="Điều hướng chính">
        <a class="side-link active" href="#" aria-label="Quản lý đoàn vào">♙</a>
        <a class="side-link" href="#" aria-label="Trang chủ">⌂</a>
        <a class="side-link" href="#" aria-label="Hồ sơ">▤</a>
        <a class="side-link" href="#" aria-label="Nhân sự">♧</a>
        <a class="side-link" href="#" aria-label="Lịch">□</a>
        <a class="side-link" href="#" aria-label="Báo cáo">╙</a>
        <a class="side-link bottom" href="#" aria-label="Thu gọn">‹</a>
      </aside>

      <main class="main-panel">
        <RouterView />
      </main>
    </div>
  </div>
</template>
