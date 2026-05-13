<template>
  <main class="page">
    <div class="page-header">
      <div>
        <p class="eyebrow">Sprint 1</p>
        <h1>Danh mục tổ chức</h1>
      </div>
    </div>

    <section class="quick-links">
      <RouterLink class="quick-link" to="/organizations/internal">
        <strong>Quản lý tổ chức trong VHL</strong>
        <span>Danh sách, thêm, sửa, xóa và quản lý thành viên.</span>
      </RouterLink>
      <RouterLink class="quick-link" to="/organizations/external">
        <strong>Quản lý tổ chức đối tác ngoài VHL</strong>
        <span>Danh sách, thêm, sửa, xóa thông tin đối tác.</span>
      </RouterLink>
    </section>
  </main>
</template>
