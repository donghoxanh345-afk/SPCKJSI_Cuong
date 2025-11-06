const queryParams = new URLSearchParams(window.location.search);
const productId = queryParams.get('id'); // giữ nguyên kiểu chuỗi

// 👉 Danh sách sản phẩm tùy chỉnh (không có trong API)
const customProducts = [
  {
    id: 100000000000000,
    title: "Iphone 17 Pro Max",
    category: "smartphones",
    description: " iPhone 17 Pro Max sở hữu màn hình OLED 6.9 inch siêu sáng, chip A19 Pro mạnh mẽ, cụm 3 camera 48MP với zoom quang 8x và quay video Dolby Vision. Thiết kế mới, pin lớn 5088mAh, chống nước IP68 – tất cả tạo nên trải nghiệm đỉnh cao.",
    price: 1190,
    thumbnail: "iphone-do-nentrang.png"
  },
 
];

// 👉 Hàm lấy sản phẩm theo ID (kiểm tra custom products trước, sau đó API)
async function getProductById(id) {
  // Kiểm tra trong danh sách sản phẩm tùy chỉnh trước
  const customProduct = customProducts.find(p => p.id == id);
  if (customProduct) {
    return customProduct;
  }
  
  // Nếu không có, fetch từ API
  try {
    const res = await fetch(`https://dummyjson.com/products/${id}`);
    if (res.ok) {
      const product = await res.json();
      return product;
    }
  } catch (error) {
    console.error("Lỗi khi fetch từ API:", error);
  }
  
  return null;
}

// 👉 Hàm hiển thị chi tiết sản phẩm
function showProduct(product) {
  document.getElementById('product-image').src = product.thumbnail || product.images?.[0];
  document.getElementById('product-name').textContent = product.title;
  document.getElementById('product-description').textContent = product.description || "Không có mô tả";
  document.getElementById('product-type').textContent = `Phân loại: ${product.category}`;
  document.getElementById('product-price').textContent = `Giá: ${product.price} USD`;

  // 👉 Gắn sự kiện thêm vào giỏ
  const addBtn = document.getElementById('add-to-cart-btn');
  addBtn.onclick = function () {
                 let Current_user_info = localStorage.getItem("Current User Info");
    let user = JSON.parse(Current_user_info);
    let username = user?.Name || "Khách";
    let key = `Cart_${username}`;

    let cart = JSON.parse(localStorage.getItem(key)) || [];

    let existing = cart.find(item => item.id === product.id);
    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({
        id: product.id,
        name: product.title,
        img: product.thumbnail || product.images?.[0],
        price: product.price,
        quantity: 1
      });
    }

    localStorage.setItem(key, JSON.stringify(cart));
    alert("Đã thêm vào giỏ hàng!");
  // 👉 Gợi ý sản phẩm liên quan
  fetchRelatedProducts(product);
    };
}

// 👉 Hàm fetch và render sản phẩm liên quan
async function fetchRelatedProducts(product) {
  const relatedContainer = document.getElementById('related-list');
  relatedContainer.innerHTML = '';

  // Nếu là sản phẩm tùy chỉnh, lấy sản phẩm từ API cùng category
  if (customProducts.find(p => p.id == product.id)) {
    try {
      const res = await fetch(`https://dummyjson.com/products/category/${product.category}`);
      const data = await res.json();
      const related = data.products.slice(0, 3); // Lấy 3 sản phẩm đầu tiên

      for (let r of related) {
        const card = document.createElement('a');
        card.href = `TRANGCHITIET.html?id=${r.id}`;
        card.className = 'related-card';
        card.innerHTML = `
          <img src="${r.thumbnail}" alt="${r.title}">
          <h4>${r.title}</h4>
          <p>${r.price} USD</p>
        `;
        relatedContainer.appendChild(card);
      }
    } catch (error) {
      relatedContainer.innerHTML = '<p>Không thể tải sản phẩm liên quan</p>';
    }
  } else {
    // Nếu là sản phẩm từ API, lấy sản phẩm cùng category nhưng khác ID
    try {
      const res = await fetch(`https://dummyjson.com/products/category/${product.category}`);
      const data = await res.json();
      const related = data.products.filter(p => p.id !== product.id).slice(0, 3);

      for (let r of related) {
        const card = document.createElement('a');
        card.href = `TRANGCHITIET.html?id=${r.id}`;
        card.className = 'related-card';
        card.innerHTML = `
          <img src="${r.thumbnail}" alt="${r.title}">
          <h4>${r.title}</h4>
          <p>${r.price} USD</p>
        `;
        relatedContainer.appendChild(card);
      }
    } catch (error) {
      relatedContainer.innerHTML = '<p>Không thể tải sản phẩm liên quan</p>';
    }
  }
}

// 👉 Khởi chạy
getProductById(productId).then(product => {
  if (product) {
    showProduct(product);
  } else {
    // Hiển thị thông báo lỗi nếu không tìm thấy sản phẩm
    document.querySelector('.product-detail').innerHTML = `
      <h2>Sản phẩm không tồn tại</h2>
      <p>Không tìm thấy sản phẩm với ID: ${productId}</p>
      <a href="SANPHAM.html" style="color: #d92626;">← Quay lại trang sản phẩm</a>
    `;
  }
});