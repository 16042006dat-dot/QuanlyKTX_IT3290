// Biến một <select> thành combobox có ô tìm kiếm (vừa gõ vừa lọc).
// Giữ nguyên <select> (ẩn đi) để code cũ đọc .value và sự kiện 'change' vẫn chạy bình thường.
//
// Dùng:  makeSearchable(selectEl, { placeholder, onOpen });
//  - onOpen: callback gọi khi mở dropdown (dùng để nạp options động, vd lazy-load).
//    Sau khi nạp xong options vào select, gọi selectEl._ssRefresh() để cập nhật danh sách.

export function makeSearchable(select, opts = {}) {
    if (!select || select.dataset.ssReady === "1") return;
    select.dataset.ssReady = "1";

    const placeholder = opts.placeholder || "-- Tìm kiếm / chọn --";
    select.style.display = "none";

    const wrap = document.createElement("div");
    wrap.className = "ss-wrap";
    select.parentNode.insertBefore(wrap, select);
    wrap.appendChild(select);

    const input = document.createElement("input");
    input.type = "text";
    input.className = "ss-input";
    input.placeholder = placeholder;
    input.autocomplete = "off";
    wrap.appendChild(input);

    const panel = document.createElement("div");
    panel.className = "ss-panel";
    panel.style.display = "none";
    wrap.appendChild(panel);

    const selectedText = () => {
        const o = select.options[select.selectedIndex];
        return o && o.value ? o.textContent : "";
    };
    const syncInput = () => { input.value = selectedText(); };

    function buildList(filter = "") {
        const f = filter.trim().toLowerCase();
        panel.innerHTML = "";
        Array.from(select.options).forEach(o => {
            if (!o.value && f) return;                 // bỏ option rỗng khi đang gõ
            if (f && !o.textContent.toLowerCase().includes(f)) return;
            const item = document.createElement("div");
            item.className = "ss-item" + (o.value === select.value ? " ss-active" : "");
            item.textContent = o.textContent;
            item.onmousedown = (e) => {
                e.preventDefault();
                select.value = o.value;
                select.dispatchEvent(new Event("change", { bubbles: true }));
                syncInput();
                hide();
            };
            panel.appendChild(item);
        });
        if (!panel.children.length) {
            const empty = document.createElement("div");
            empty.className = "ss-empty";
            empty.textContent = "Không tìm thấy";
            panel.appendChild(empty);
        }
    }

    const show = () => { buildList(""); panel.style.display = "block"; };
    const hide = () => { panel.style.display = "none"; };

    input.addEventListener("focus", () => {
        input.value = "";
        if (opts.onOpen) opts.onOpen();
        show();
    });
    input.addEventListener("input", () => { buildList(input.value); panel.style.display = "block"; });
    input.addEventListener("blur", () => { setTimeout(() => { hide(); syncInput(); }, 160); });

    // Cho code ngoài cập nhật danh sách sau khi nạp options động
    select._ssRefresh = () => { 
        if (document.activeElement !== input) {
            syncInput(); 
        }
        if (panel.style.display === "block") buildList(input.value); 
    };

    syncInput();
}

// Tiện ích: áp cho mọi <select> khớp selector trong 1 container (mặc định document)
export function makeAllSearchable(selector, root = document) {
    root.querySelectorAll(selector).forEach(el => makeSearchable(el));
}
