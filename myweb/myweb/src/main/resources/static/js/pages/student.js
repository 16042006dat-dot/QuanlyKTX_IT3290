import { api } from "../common/api.js";
import { showLoading, hideLoading, showError, showSuccess } from "../common/ui.js";
import { checkAuth, renderLayout, isAdmin } from "../layout.js";

const isUserAdmin = isAdmin();
let currentPage = 0;
let pageSize = 10;
let totalPages = 0;
let sortBy = "mssv";
let sortDir = "asc";

// Biến lọc
let searchName = "";
let searchMssv = "";
let maPhong = "";
let trangThai = "";

let editMode = false;
let editMssv = null;

async function init() {
    const template = document.getElementById("student-template");
    if (!template) {
        console.error("Lỗi: Không tìm thấy #student-template");
        return;
    }
    const cachedHTML = template.innerHTML;

    checkAuth();
    renderLayout("Quản lý Sinh viên");

    const container = document.getElementById("app-content");
    if (container) {
        container.innerHTML = cachedHTML;
        initEvents();
        await loadStudents();
    }
}

function initEvents() {
    if (isUserAdmin) {
        const btnAdd = document.getElementById("btnOpenAdd");
        if (btnAdd) {
            btnAdd.style.display = "block";
            btnAdd.onclick = () => openModal("add");
        }
    }

    const studentForm = document.getElementById("studentForm");
    if (studentForm) {
        studentForm.onsubmit = saveStudent;
    }

    const searchBtn = document.getElementById("btnSearch");
    if (searchBtn) {
        searchBtn.onclick = performSearch;
    }

    const btnClearFilter = document.getElementById("btnClearFilter");
    if (btnClearFilter) {
        btnClearFilter.onclick = clearFilter;
    }

    const btnPrevPage = document.getElementById("btnPrevPage");
    const btnNextPage = document.getElementById("btnNextPage");
    if (btnPrevPage) {
        btnPrevPage.onclick = () => {
            if (currentPage > 0) {
                currentPage--;
                loadStudents();
            }
        };
    }
    if (btnNextPage) {
        btnNextPage.onclick = () => {
            if (currentPage < totalPages - 1) {
                currentPage++;
                loadStudents();
            }
        };
    }

    // Sắp xếp
    document.querySelectorAll(".sortable").forEach(th => {
        th.onclick = () => {
            const field = th.getAttribute("data-sort");
            if (sortBy === field) {
                sortDir = sortDir === "asc" ? "desc" : "asc";
            } else {
                sortBy = field;
                sortDir = "asc";
            }
            currentPage = 0;
            loadStudents();
        };
    });
}

async function loadStudents() {
    try {
        showLoading();

        searchName = document.getElementById("searchName")?.value || "";
        searchMssv = document.getElementById("searchMssv")?.value || "";
        maPhong = document.getElementById("filterRoom")?.value || "";
        trangThai = document.getElementById("filterStatus")?.value || "";

        const params = {
            page: currentPage,
            size: pageSize,
            sortBy: sortBy,
            sortDir: sortDir
        };

        if (searchName) params.searchName = searchName;
        if (searchMssv) params.searchMssv = searchMssv;
        if (maPhong) params.maPhong = parseInt(maPhong);
        if (trangThai) params.trangThai = trangThai;

        const result = await api.getWithParams("/students", params);
        totalPages = result.totalPages || 0;

        const tbody = document.getElementById("student-list-body");
        const pageInfo = document.getElementById("pageInfo");

        if (!tbody) return;
        if (pageInfo) {
            pageInfo.textContent = `Trang ${currentPage + 1} / ${totalPages || 1} (${result.content?.length || 0} bản ghi)`;
        }

        if (!result.content || result.content.length === 0) {
            const colSpan = isUserAdmin ? 5 : 4;
            tbody.innerHTML = `<tr><td colspan="${colSpan}" style="text-align:center; padding:20px">Không có dữ liệu</td></tr>`;
            return;
        }

        tbody.innerHTML = result.content.map(student => `
            <tr style="border-bottom: 1px solid #eee">
                <td style="padding:12px"><b>${escapeHtml(student.mssv)}</b></td>
                <td style="padding:12px">${escapeHtml(student.name || '')}</td>
                <td style="padding:12px">${escapeHtml(student.className || 'N/A')}</td>
                <td style="padding:12px">${escapeHtml(student.maPhong || 'Chưa xếp')}</td>
                <td class="action-buttons">
                    <button onclick="window.viewStudentDetail('${student.mssv}')" class="btn-view">👁️ Chi tiết</button>
                    ${isUserAdmin ? `<button onclick="window.deleteStudent('${student.mssv}')" class="btn-delete">🗑️ Xóa</button>` : ''}
                </td>
            </tr>
        `).join("");
    } catch (err) {
        showError("Lỗi tải danh sách: " + err.message);
    } finally {
        hideLoading();
    }
}

async function performSearch() {
    currentPage = 0;
    await loadStudents();
}

function clearFilter() {
    const ids = ["searchName", "searchMssv", "filterRoom", "filterStatus"];
    ids.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = "";
    });
    currentPage = 0;
    loadStudents();
}

function openModal(mode) {
    const modal = document.getElementById("studentModal");
    const formSection = document.getElementById("studentFormSection");
    const detailSection = document.getElementById("studentDetailSection");
    if (!modal) return;

    if (mode === "add") {
        editMode = false;
        editMssv = null;
        formSection.style.display = "block";
        detailSection.style.display = "none";
        const form = document.getElementById("studentForm");
        if (form) form.reset();
        const mssvInput = document.getElementById("mssv");
        if (mssvInput) {
            mssvInput.disabled = false;
            mssvInput.readOnly = false;
        }
        const submitBtn = document.querySelector("#studentForm button[type='submit']");
        if (submitBtn) submitBtn.textContent = "Thêm mới";
        modal.style.display = "flex";
    } else if (mode === "detail" && editMssv) {
        formSection.style.display = "none";
        detailSection.style.display = "block";
        modal.style.display = "flex";
    }
}

function closeModal() {
    const modal = document.getElementById("studentModal");
    if (modal) modal.style.display = "none";
    editMode = false;
    editMssv = null;
}

window.viewStudentDetail = async (mssv) => {
    try {
        showLoading();
        const student = await api.get(`/students/${mssv}`);
        editMssv = mssv;

        const detailContent = document.getElementById("studentDetailContent");
        if (detailContent) {
            detailContent.innerHTML = `
                <div class="detail-info">
                    <p><strong>Mã số sinh viên:</strong> ${escapeHtml(student.mssv)}</p>
                    <p><strong>Họ tên:</strong> ${escapeHtml(student.name)}</p>
                    <p><strong>Lớp:</strong> ${escapeHtml(student.className)}</p>
                    <p><strong>Ngày sinh:</strong> ${student.userDate || 'N/A'}</p>
                    <p><strong>Giới tính:</strong> ${escapeHtml(student.userGender || 'N/A')}</p>
                    <p><strong>Địa chỉ:</strong> ${escapeHtml(student.userAddress || 'N/A')}</p>
                    <p><strong>Số điện thoại:</strong> ${escapeHtml(student.sdt || 'N/A')}</p>
                    <p><strong>Email:</strong> ${escapeHtml(student.email || 'N/A')}</p>
                    <p><strong>Phòng:</strong> ${escapeHtml(student.maPhong || 'Chưa xếp')}</p>
                </div>
                <div class="detail-actions">
                    ${isUserAdmin ? `<button onclick="window.editStudent('${student.mssv}')" class="btn-edit">✏️ Sửa</button>` : ''}
                    <button onclick="window.closeModal()" class="btn-close">Đóng</button>
                </div>
            `;
        }
        openModal("detail");
    } catch (err) {
        showError("Lỗi tải chi tiết: " + err.message);
    } finally {
        hideLoading();
    }
};

window.editStudent = async (mssv) => {
    try {
        showLoading();
        const student = await api.get(`/students/${mssv}`);

        // ⭐ KHÔNG CHO SỬA MSSV - khóa ô input lại
        const mssvInput = document.getElementById("mssv");
        if (mssvInput) {
            mssvInput.value = student.mssv;
            mssvInput.disabled = true;
            mssvInput.readOnly = true;
        }
        
        const nameEl = document.getElementById("name");
        if (nameEl) nameEl.value = student.name || "";
        
        const classNameEl = document.getElementById("className");
        if (classNameEl) classNameEl.value = student.className || "";
        
        const userDateEl = document.getElementById("userDate");
        if (userDateEl) userDateEl.value = student.userDate || "";
        
        const userGenderEl = document.getElementById("userGender");
        if (userGenderEl) userGenderEl.value = student.userGender || "";
        
        const userAddressEl = document.getElementById("userAddress");
        if (userAddressEl) userAddressEl.value = student.userAddress || "";
        
        const sdtEl = document.getElementById("sdt");
        if (sdtEl) sdtEl.value = student.sdt || "";
        
        const emailEl = document.getElementById("email");
        if (emailEl) emailEl.value = student.email || "";
        

        editMode = true;
        editMssv = mssv;

        const submitBtn = document.querySelector("#studentForm button[type='submit']");
        if (submitBtn) submitBtn.textContent = "Cập nhật";

        const formSection = document.getElementById("studentFormSection");
        const detailSection = document.getElementById("studentDetailSection");
        if (formSection && detailSection) {
            formSection.style.display = "block";
            detailSection.style.display = "none";
        }
        document.getElementById("studentModal").style.display = "flex";
    } catch (err) {
        showError("Lỗi tải dữ liệu: " + err.message);
    } finally {
        hideLoading();
    }
};

async function saveStudent(e) {
    e.preventDefault();

    const studentData = {
        mssv: document.getElementById("mssv")?.value,
        name: document.getElementById("name")?.value,
        className: document.getElementById("className")?.value,
        userDate: document.getElementById("userDate")?.value || null,
        userGender: document.getElementById("userGender")?.value || null,
        userAddress: document.getElementById("userAddress")?.value || null,
        sdt: document.getElementById("sdt")?.value || null,
        email: document.getElementById("email")?.value || null,
        password: document.getElementById("password")?.value || null
    };

    // Validate required fields
    if (!studentData.mssv || !studentData.name || !studentData.className) {
        showError("Vui lòng điền đầy đủ thông tin bắt buộc (MSSV, Họ tên, Lớp)");
        return;
    }

    try {
        showLoading();
        if (editMode && editMssv) {
            // ⭐ KHI SỬA: XÓA MSSV KHỎI DATA ĐỂ TRÁNH GỬI LÊN BACKEND
            delete studentData.mssv;
            await api.put(`/students/${editMssv}`, studentData);
            showSuccess("Cập nhật sinh viên thành công!");
        } else {
            await api.post("/students", studentData);
            showSuccess("Thêm sinh viên thành công!");
        }
        closeModal();
        await loadStudents();
    } catch (err) {
        let errorMessage = err.message;
        if (errorMessage.includes("STUDENT_ID_EXISTS")) {
            errorMessage = "Mã số sinh viên đã tồn tại!";
        } else if (errorMessage.includes("Email")) {
            errorMessage = "Email đã được sử dụng!";
        } else if (errorMessage.includes("Số điện thoại")) {
            errorMessage = "Số điện thoại đã được sử dụng!";
        }
        showError("Lỗi: " + errorMessage);
    } finally {
        hideLoading();
    }
}

window.deleteStudent = async (mssv) => {
    if (!confirm(`Bạn có chắc muốn xóa sinh viên ${mssv}?`)) return;
    try {
        showLoading();
        await api.delete(`/students/${mssv}`);
        showSuccess("Xóa sinh viên thành công!");
        await loadStudents();
    } catch (err) {
        showError("Lỗi khi xóa: " + err.message);
    } finally {
        hideLoading();
    }
};

window.closeModal = closeModal;

function escapeHtml(text) {
    if (!text) return '';
    const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
    return String(text).replace(/[&<>"']/g, m => map[m]);
}

init();