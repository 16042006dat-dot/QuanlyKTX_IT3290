const API_URL = "http://localhost:8080/api/nhanvien";
let currentManagerId = null;

// 1. Hàm hiển thị danh sách theo cấu trúc Sếp -> Nhân viên
async function loadList() {
    const res = await fetch(API_URL);
    const data = await res.json();
    
    // Lọc bỏ dòng trắng rác
    const cleanData = data.filter(nv => nv.maNV && nv.maNV.trim() !== "");

    // Bước 1: Tìm danh sách những ông là Sếp (có người trỏ vào)
    const managers = cleanData.filter(m => 
        cleanData.some(sub => sub.nguoiPhuTrach && sub.nguoiPhuTrach.maNV === m.maNV)
    );

    // Bước 2: Tìm danh sách những ông đang "bơ vơ" (không có sếp và cũng không quản lý ai)
    const orphans = cleanData.filter(nv => 
        !nv.nguoiPhuTrach && !managers.some(m => m.maNV === nv.maNV)
    );

    let html = '';

    // Bước 3: In các nhóm Sếp + Nhân viên cấp dưới
    managers.forEach(m => {
        // Vẽ dòng Sếp (Màu vàng)
        html += renderRow(m, true);
        
        // Vẽ các nhân viên của sếp này ngay bên dưới
        const subs = cleanData.filter(s => s.nguoiPhuTrach && s.nguoiPhuTrach.maNV === m.maNV);
        subs.forEach(s => {
            html += renderRow(s, false);
        });
    });

    // Bước 4: In những người còn lại (không thuộc nhóm nào)
    orphans.forEach(o => {
        html += renderRow(o, false);
    });

    document.getElementById('list-nv').innerHTML = html;
}

// Hàm vẽ một dòng TR
function renderRow(nv, isManager) {
    const rowClass = isManager ? 'manager-row' : '';
    const label = isManager ? '<span class="label-manager">QUẢN LÝ</span>' : '';
    return `
        <tr class="${rowClass}">
            <td>${nv.maNV}</td>
            <td>${label} ${nv.hoNV} ${nv.tenDemNV} ${nv.tenNV}</td>
            <td>${nv.gioiTinh || 'Chưa rõ'}</td>
            <td>${nv.chucVu}</td>
            <td>${nv.sdtNV}</td>
            <td>
                <button class="btn-action-blue" onclick="openPhuTrach('${nv.maNV}')">Phụ trách</button>
                <button class="btn-action-red" onclick="deleteNV('${nv.maNV}')">Xóa</button>
            </td>
        </tr>`;
}

// 2. Thêm thành viên vào nhóm (Có kiểm tra lỗi từ Backend)
async function addMember() {
    const subId = document.getElementById('subIdInput').value;
    if (!subId) return alert("Nhập mã NV cần thêm!");
    
    const res = await fetch(`${API_URL}/assign/${subId}/${currentManagerId}`, { method: 'PUT' });
    
    if (res.ok) {
        document.getElementById('subIdInput').value = '';
        loadSubordinates();
        loadList(); // Refresh bảng chính
    } else {
        const errorMsg = await res.text();
        alert(errorMsg); // Sẽ hiện: "Nhân viên này đã có người quản lý rồi!"
    }
}

// --- CÁC HÀM CÒN LẠI GIỮ NGUYÊN ---
async function saveNV(isClose) {
    const ma = document.getElementById('maNV').value;
    if (!ma) return alert("Phải nhập mã!");
    const nv = {
        maNV: ma, hoNV: document.getElementById('hoNV').value,
        tenDemNV: document.getElementById('tenDemNV').value,
        tenNV: document.getElementById('tenNV').value,
        gioiTinh: document.getElementById('gioiTinh').value,
        chucVu: document.getElementById('chucVu').value,
        sdtNV: document.getElementById('sdtNV').value
    };
    await fetch(API_URL, { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(nv) });
    if (isClose) hideForm();
    else document.querySelectorAll('.modal-content input').forEach(i => i.value = '');
    loadList();
}

async function deleteNV(id) {
    if(confirm('Xóa nhân viên? (Cấp dưới sẽ được giải phóng)')) {
        await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
        loadList();
    }
}

async function openPhuTrach(id) {
    currentManagerId = id;
    document.getElementById('manager-name').innerText = id;
    document.getElementById('modal-phutrach').style.display = 'block';
    loadSubordinates();
}

async function loadSubordinates() {
    const res = await fetch(`${API_URL}/subordinates/${currentManagerId}`);
    const data = await res.json();
    let html = '';
    data.forEach(nv => {
        html += `<tr><td>${nv.maNV}</td><td>${nv.tenNV}</td><td><button onclick="unassign('${nv.maNV}')">Giải phóng</button></td></tr>`;
    });
    document.getElementById('list-subordinates').innerHTML = html;
}

async function unassign(subId) {
    await fetch(`${API_URL}/unassign/${subId}`, { method: 'PUT' });
    loadSubordinates();
    loadList();
}

function closePhuTrach() { document.getElementById('modal-phutrach').style.display = 'none'; }
function showForm() { document.getElementById('form-container').style.display = 'block'; }
function hideForm() { document.getElementById('form-container').style.display = 'none'; }

loadList();