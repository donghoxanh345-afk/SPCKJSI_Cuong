// SEARCH.js - Enhanced Search với dropdown hoạt động trên MỌI trang

let searchTimeout;
let currentSearchTerm = '';

// Hàm lấy tất cả sản phẩm (tương thích với TIMKIEM.js)
function getAllProductsForSearch() {
    let products = [];
    
    // 1. Ưu tiên từ globalProductList
    if (typeof window.globalProductList !== 'undefined' && window.globalProductList.length > 0) {
        products = [...window.globalProductList];
        console.log('SEARCH: Lấy từ globalProductList:', products.length);
        return products;
    }
    
    // 2. Từ product_list
    if (typeof product_list !== 'undefined' && product_list.length > 0) {
        products = [...product_list];
        console.log('SEARCH: Lấy từ product_list:', products.length);
        return products;
    }
    
    // 3. Từ filtered_list
    if (typeof filtered_list !== 'undefined' && filtered_list.length > 0) {
        products = [...filtered_list];
        console.log('SEARCH: Lấy từ filtered_list:', products.length);
        return products;
    }
    
    // 4. Custom products fallback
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
    
    console.log('SEARCH: Chỉ có custom products');
    return customProducts;
}

// Hàm tìm kiếm với dropdown
function performEnhancedSearch(searchTerm) {
    const dropdown = document.getElementById('searchDropdown');
    const loading = document.getElementById('searchLoading');
    
    if (!dropdown || !loading) {
        console.error('Không tìm thấy dropdown hoặc loading element');
        return;
    }
    
    if (!searchTerm.trim()) {
        dropdown.classList.remove('show');
        return;
    }
    
    currentSearchTerm = searchTerm.trim();
    loading.classList.add('show');
    dropdown.classList.add('show');
    
    // Simulate loading (để UX mượt hơn)
    setTimeout(() => {
        loading.classList.remove('show');
        
        const allProducts = getAllProductsForSearch();
        
        if (allProducts.length === 0) {
            console.warn('SEARCH: Không có sản phẩm để tìm kiếm');
            updateSearchDropdown([]);
            return;
        }
        
        const results = allProducts.filter(product => 
            product.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            product.category.toLowerCase().includes(searchTerm.toLowerCase())
        );
        
        console.log('SEARCH: Tìm thấy', results.length, 'kết quả');
        updateSearchDropdown(results.slice(0, 5)); // Chỉ hiển thị 5 kết quả đầu
    }, 300);
}

// Cập nhật dropdown với kết quả
function updateSearchDropdown(results) {
    const dropdown = document.getElementById('searchDropdown');
    const loading = document.getElementById('searchLoading');
    
    if (!dropdown) return;
    
    dropdown.innerHTML = '';
    if (loading) {
        dropdown.appendChild(loading);
    }
    
    if (results.length === 0) {
        const noResults = document.createElement('div');
        noResults.className = 'no-results';
        noResults.innerHTML = '<i class="fas fa-search"></i><p>Không tìm thấy sản phẩm</p>';
        dropdown.appendChild(noResults);
        return;
    }
    
    results.forEach(product => {
        const resultItem = document.createElement('a');
        resultItem.href = `TRANGCHITIET.html?id=${product.id}`;
        resultItem.className = 'search-result-item';
        resultItem.innerHTML = `
            <img src="${product.image || product.thumbnail}" alt="${product.title}" class="search-result-image">
            <div class="search-result-info">
                <h4>${product.title}</h4>
                <p>${product.category}</p>
            </div>
            <div class="search-result-price">${product.price} USD</div>
        `;
        dropdown.appendChild(resultItem);
    });
}

// Khởi tạo enhanced search
function initEnhancedSearch() {
    const searchInput = document.getElementById('searchInput');
    const dropdown = document.getElementById('searchDropdown');
    
    console.log('SEARCH.js: Khởi tạo enhanced search');
    
    if (!searchInput) {
        console.error('SEARCH: Không tìm thấy searchInput');
        return;
    }
    
    // Lắng nghe sự kiện input
    searchInput.addEventListener('input', function() {
        clearTimeout(searchTimeout);
        const searchTerm = this.value;
        
        if (searchTerm.trim() === '') {
            if (dropdown) dropdown.classList.remove('show');
            return;
        }
        
        searchTimeout = setTimeout(() => {
            performEnhancedSearch(searchTerm);
        }, 300);
    });
    
    // Click outside để đóng dropdown
    document.addEventListener('click', function(e) {
        if (!e.target.closest('.search-container')) {
            if (dropdown) dropdown.classList.remove('show');
        }
    });
    
    // Focus vào input để mở dropdown nếu có nội dung
    searchInput.addEventListener('focus', function() {
        if (this.value.trim() !== '') {
            performEnhancedSearch(this.value);
        }
    });
    
    console.log('SEARCH.js: Đã khởi tạo xong');
}

// Đợi DOM load xong VÀ đợi PRODUCTS_DATA.js load xong
document.addEventListener('DOMContentLoaded', function() {
    console.log('SEARCH.js: DOMContentLoaded');
    
    // Hàm kiểm tra và khởi tạo
    function tryInit() {
        // Kiểm tra xem đã có sản phẩm chưa
        const hasProducts = (typeof window.globalProductList !== 'undefined' && window.globalProductList.length > 0) ||
                           (typeof product_list !== 'undefined' && product_list.length > 0);
        
        if (hasProducts || window.isProductsLoaded) {
            console.log('SEARCH.js: Đã có dữ liệu sản phẩm, khởi tạo search');
            initEnhancedSearch();
        } else {
            console.log('SEARCH.js: Chờ dữ liệu sản phẩm...');
            // Thử lại sau 500ms
            setTimeout(tryInit, 500);
        }
    }
    
    // Bắt đầu thử khởi tạo
    setTimeout(tryInit, 100);
});

// Export
window.performEnhancedSearch = performEnhancedSearch;
window.updateSearchDropdown = updateSearchDropdown;