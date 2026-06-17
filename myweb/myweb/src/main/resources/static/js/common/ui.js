// ==========================
// LOADING
// ==========================
export function showLoading() {
    let loading = document.getElementById("loading");

    if (!loading) {
        loading = document.createElement("div");
        loading.id = "loading";
        loading.innerHTML = "Đang tải...";
        loading.style = `
            position: fixed;
            top:0;left:0;right:0;bottom:0;
            background: rgba(0,0,0,0.3);
            display:flex;
            justify-content:center;
            align-items:center;
            color:white;
            font-size:20px;
            z-index:9999;
        `;
        document.body.appendChild(loading);
    }
    loading.style.display = "flex";
}

export function hideLoading() {
    const loading = document.getElementById("loading");
    if (loading) loading.style.display = "none";
}

// ==========================
// ALERT
// ==========================
export function showSuccess(msg) {
    alert("✅ " + msg);
}

export function showError(msg) {
    alert("❌ " + msg);
}

// ==========================
// CONFIRM
// ==========================
export function confirmDelete(message = "Bạn có chắc không?") {
    return confirm(message);
}

// ==========================
// MODAL
// ==========================
export function openModal(id) {
    const modal = document.getElementById(id);
    if (modal) modal.style.display = "block";
}

export function closeModal(id) {
    const modal = document.getElementById(id);
    if (modal) modal.style.display = "none";
}

// ==========================
// FORMAT
// ==========================
export function formatMoney(number) {
    return Number(number).toLocaleString("vi-VN") + " VNĐ";
}

export function formatDate(dateStr) {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    return d.toLocaleDateString("vi-VN");
}