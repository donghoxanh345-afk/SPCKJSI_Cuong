// PRODUCTS_DATA.js - File quản lý dữ liệu sản phẩm cho toàn bộ website

// Khởi tạo biến toàn cục
window.globalProductList = [];
window.isProductsLoaded = false;

// Sản phẩm tùy chỉnh (luôn có sẵn)
const customProducts = [
    {
        id: 100000000000000,
        title: "iPhone 17 Pro Max",
        category: "smartphones",
        description: "iPhone 17 Pro Max sở hữu màn hình OLED 6.9 inch siêu sáng, chip A19 Pro mạnh mẽ, cụm 3 camera 48MP với zoom quang 8x và quay video Dolby Vision. Thiết kế mới, pin lớn 5088mAh, chống nước IP68 – tất cả tạo nên trải nghiệm đỉnh cao.",
        price: 1190,
        thumbnail: "iphone-do-nentrang.png",
        image: "iphone-do-nentrang.png"
    }
];

// Hàm load dữ liệu sản phẩm từ API
async function loadGlobalProducts() {
    if (window.isProductsLoaded) {
        return window.globalProductList;
    }

    try {
        console.log('Đang tải dữ liệu sản phẩm...');
        
        const categories = ['smartphones', 'laptops'];
        let allProducts = [...customProducts]; // Thêm sản phẩm custom trước

        // Fetch từ API
        for (let cat of categories) {
            try {
                const res = await fetch(`https://dummyjson.com/products/category/${cat}`);
                const data = await res.json();
                
                const products = data.products.map(p => ({
                    id: p.id,
                    title: p.title,
                    price: p.price,
                    thumbnail: p.thumbnail,
                    image: p.thumbnail,
                    category: cat,
                    description: p.description || ""
                }));
                
                allProducts = allProducts.concat(products);
            } catch (error) {
                console.error(`Lỗi khi load category ${cat}:`, error);
            }
        }

        // Lưu vào biến toàn cục
        window.globalProductList = allProducts;
        window.isProductsLoaded = true;
        
        console.log(`Đã load ${allProducts.length} sản phẩm`);
        return allProducts;
        
    } catch (error) {
        console.error('Lỗi khi load sản phẩm:', error);
        // Nếu lỗi, ít nhất vẫn có custom products
        window.globalProductList = customProducts;
        window.isProductsLoaded = true;
        return customProducts;
    }
}

// Hàm lấy tất cả sản phẩm (sử dụng cho tìm kiếm)
function getAllProducts() {
    if (window.isProductsLoaded) {
        return window.globalProductList;
    }
    
    // Nếu chưa load, trả về custom products và trigger load
    loadGlobalProducts();
    return customProducts;
}

// Tự động load khi script được load
loadGlobalProducts();

// Export để sử dụng ở các file khác
window.loadGlobalProducts = loadGlobalProducts;
window.getAllProducts = getAllProducts;