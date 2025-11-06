// TIMKIEM.js - Chức năng tìm kiếm hoạt động trên MỌI trang

// Hàm lấy tất cả sản phẩm từ nhiều nguồn
function getAllProducts() {
    let products = [];
    
    // 1. Ưu tiên lấy từ globalProductList (được load từ PRODUCTS_DATA.js)
    if (typeof window.globalProductList !== 'undefined' && window.globalProductList.length > 0) {
        products = [...window.globalProductList];
        console.log('Lấy sản phẩm từ globalProductList:', products.length);
        return products;
    }
    
    // 2. Fallback: Lấy từ product_list (trang chủ/sản phẩm)
    if (typeof product_list !== 'undefined' && product_list.length > 0) {
        products = [...product_list];
        console.log('Lấy sản phẩm từ product_list:', products.length);
        return products;
    }
    
    // 3. Fallback: Lấy từ filtered_list
    if (typeof filtered_list !== 'undefined' && filtered_list.length > 0) {
        products = [...filtered_list];
        console.log('Lấy sản phẩm từ filtered_list:', products.length);
        return products;
    }
    
    // 4. Custom products (luôn có)
    const customProducts = [
        {
            id: 100000000000000,
            title: "iPhone 17 Pro Max",
            category: "smartphones",
            price: 1190,
            image: "iphone-do-nentrang.png",
            thumbnail: "iphone-do-nentrang.png"
        }
    ];
    
    console.log('Chỉ có custom products:', customProducts.length);
    return customProducts;
}

// Hàm tìm kiếm chính
function searchProducts() {
    const searchInput = document.getElementById('searchInput');
    if (!searchInput) {
        console.log('Không tìm thấy ô tìm kiếm');
        return;
    }
    
    const searchTerm = searchInput.value.toLowerCase().trim();
    console.log('Tìm kiếm:', searchTerm);
    
    // Lấy danh sách sản phẩm
    const allProducts = getAllProducts();
    
    if (allProducts.length === 0) {
        console.warn('Không có sản phẩm để tìm kiếm');
        return;
    }
    
    // Xác định trang hiện tại
    const currentPath = window.location.pathname;
    
    if (currentPath.includes('SANPHAM.html')) {
        searchInProductsPage(searchTerm, allProducts);
    } else if (currentPath.includes('TRANGCHU.html')) {
        searchInHomePage(searchTerm, allProducts);
    } else {
        // Các trang khác: Không lọc sản phẩm, chỉ hiển thị trong dropdown
        console.log('Trang khác - không lọc sản phẩm trực tiếp');
    }
}

// Tìm kiếm trong trang sản phẩm
function searchInProductsPage(searchTerm, allProducts) {
    let filteredResults = [];
    
    if (searchTerm === '') {
        filteredResults = [...allProducts];
    } else {
        filteredResults = allProducts.filter(product => 
            product.title.toLowerCase().includes(searchTerm) ||
            product.category.toLowerCase().includes(searchTerm)
        );
    }
    
    // Cập nhật filtered_list nếu có
    if (typeof filtered_list !== 'undefined') {
        window.filtered_list = filteredResults;
    }
    
    // Gọi hàm render nếu có
    if (typeof render === 'function') {
        render();
    } else if (typeof window.renderProducts === 'function') {
        window.renderProducts();
    }
    
    // Hiển thị thông báo nếu không có kết quả
    const container = document.getElementById('spnb');
    if (container && filteredResults.length === 0 && searchTerm !== '') {
        container.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 2rem;">
                <i class="fas fa-search" style="font-size: 3rem; color: #ccc; margin-bottom: 1rem;"></i>
                <h3>Không tìm thấy sản phẩm nào</h3>
                <p>Hãy thử tìm kiếm với từ khóa khác</p>
                <button onclick="clearSearch()" style="
                    background: var(--primary-color);
                    color: white;
                    border: none;
                    padding: 10px 20px;
                    border-radius: 8px;
                    cursor: pointer;
                    margin-top: 1rem;
                ">Xóa tìm kiếm</button>
            </div>
        `;
    }
}

// Tìm kiếm trong trang chủ
function searchInHomePage(searchTerm, allProducts) {
    let filteredResults = [];
    
    if (searchTerm === '') {
        filteredResults = [...allProducts];
    } else {
        filteredResults = allProducts.filter(product => 
            product.title.toLowerCase().includes(searchTerm) ||
            product.category.toLowerCase().includes(searchTerm)
        );
    }
    
    // Cập nhật filtered_list nếu có
    if (typeof filtered_list !== 'undefined') {
        window.filtered_list = filteredResults;
    }
    
    // Gọi hàm render nếu có
    if (typeof render === 'function') {
        render();
    }
    
    // Hiển thị thông báo nếu không có kết quả
    const container = document.getElementById('spnb');
    if (container && filteredResults.length === 0 && searchTerm !== '') {
        container.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 2rem;">
                <i class="fas fa-search" style="font-size: 3rem; color: #ccc; margin-bottom: 1rem;"></i>
                <h3>Không tìm thấy sản phẩm nào</h3>
                <p>Hãy thử tìm kiếm với từ khóa khác</p>
                <button onclick="clearSearch()" style="
                    background: var(--primary-color);
                    color: white;
                    border: none;
                    padding: 10px 20px;
                    border-radius: 8px;
                    cursor: pointer;
                    margin-top: 1rem;
                ">Xóa tìm kiếm</button>
            </div>
        `;
    }
}

// Xóa tìm kiếm
function clearSearch() {
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.value = '';
        searchProducts();
    }
    
    // Reset về trạng thái ban đầu
    const currentPath = window.location.pathname;
    
    if (currentPath.includes('SANPHAM.html') || currentPath.includes('TRANGCHU.html')) {
        const allProducts = getAllProducts();
        
        if (typeof filtered_list !== 'undefined') {
            window.filtered_list = [...allProducts];
        }
        
        if (typeof render === 'function') {
            render();
        } else if (typeof window.renderProducts === 'function') {
            window.renderProducts();
        }
    }
}

// Khởi tạo chức năng tìm kiếm
function initSearch() {
    const searchBtn = document.getElementById('searchBtn');
    const searchInput = document.getElementById('searchInput');
    
    console.log('Khởi tạo tìm kiếm...');
    console.log('Search button:', searchBtn);
    console.log('Search input:', searchInput);
    
    if (searchBtn) {
        searchBtn.onclick = function(e) {
            e.preventDefault();
            console.log('Click nút tìm kiếm');
            searchProducts();
        };
    }
    
    if (searchInput) {
        // Enter để tìm kiếm
        searchInput.onkeypress = function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                console.log('Nhấn Enter');
                searchProducts();
            }
        };
        
        // Tự động tìm kiếm khi gõ (debounce 500ms)
        searchInput.oninput = function() {
            clearTimeout(window.searchTimeout);
            window.searchTimeout = setTimeout(() => {
                console.log('Tự động tìm kiếm:', this.value);
                searchProducts();
            }, 500);
        };
    }
}

// Đợi trang load xong
document.addEventListener('DOMContentLoaded', function() {
    console.log('TIMKIEM.js đã được tải');
    
    // Đợi một chút để các script khác load
    setTimeout(() => {
        // Load dữ liệu sản phẩm nếu chưa có
        if (typeof window.loadGlobalProducts === 'function' && !window.isProductsLoaded) {
            window.loadGlobalProducts().then(() => {
                console.log('Đã load sản phẩm toàn cục');
                initSearch();
            });
        } else {
            initSearch();
        }
    }, 1000);
});

// Export các hàm
window.searchProducts = searchProducts;
window.clearSearch = clearSearch;
window.getAllProducts = getAllProducts;