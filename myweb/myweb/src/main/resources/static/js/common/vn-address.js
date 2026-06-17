// Tiện ích địa chỉ hành chính VN (sau sáp nhập 2025 - hệ 2 cấp: Tỉnh + Phường/Xã).
// Dữ liệu: /js/common/vn-address.json  (mỗi tỉnh có mảng wards).
//
// Dùng: await setupAddressSelect(provinceSelect, communeSelect, { province, commune });
//  - provinceSelect: <select> Tỉnh/Thành phố   (lưu vào cột province)
//  - communeSelect : <select> Phường/Thị trấn  (lưu vào cột district)
//  - initial.province / initial.commune: giá trị cũ để chọn lại khi sửa.
// Mỗi select được bọc thành ô gõ-để-tìm (makeSearchable). Code đọc .value như cũ.

import { makeSearchable } from "./searchable-select.js";

let _dataPromise = null;
function loadData() {
    if (!_dataPromise) {
        _dataPromise = fetch("/js/common/vn-address.json")
            .then(r => r.json())
            .catch(err => { _dataPromise = null; throw err; });
    }
    return _dataPromise;
}

const esc = s => String(s == null ? "" : s).replace(/"/g, "&quot;").replace(/</g, "&lt;");

export async function setupAddressSelect(provinceSel, communeSel, initial = {}) {
    if (!provinceSel || !communeSel) return;
    const data = await loadData();

    // ----- Tỉnh/Thành -----
    let opts = `<option value="">-- Chọn tỉnh/thành --</option>`;
    opts += data.map(p => `<option value="${esc(p.name)}">${esc(p.name)}</option>`).join("");
    // Giữ giá trị cũ nếu không khớp danh sách mới
    if (initial.province && !data.some(p => p.name === initial.province)) {
        opts += `<option value="${esc(initial.province)}">${esc(initial.province)} (cũ)</option>`;
    }
    provinceSel.innerHTML = opts;
    provinceSel.value = initial.province || "";

    // ----- Phường/Xã theo tỉnh -----
    const fillCommunes = (provName, selected) => {
        const prov = data.find(p => p.name === provName);
        const wards = prov ? prov.wards : [];
        let html = `<option value="">-- Chọn phường/xã --</option>`;
        html += wards.map(w => `<option value="${esc(w.name)}">${esc(w.name)}</option>`).join("");
        if (selected && !wards.some(w => w.name === selected)) {
            html += `<option value="${esc(selected)}">${esc(selected)} (cũ)</option>`;
        }
        communeSel.innerHTML = html;
        communeSel.value = selected || "";
        if (communeSel._ssRefresh) communeSel._ssRefresh();
    };
    fillCommunes(initial.province, initial.commune);

    provinceSel.addEventListener("change", () => fillCommunes(provinceSel.value, ""));

    makeSearchable(provinceSel, { placeholder: "Gõ để tìm tỉnh/thành..." });
    makeSearchable(communeSel, { placeholder: "Gõ để tìm phường/xã..." });
    if (provinceSel._ssRefresh) provinceSel._ssRefresh();
}
