// === DÙNG FIRESTORE GIỐNG GIOHANGv2.JS ===
import { addToCartFirestore } from "./GIOHANGv2.js";

const queryParams = new URLSearchParams(window.location.search);
const productId = queryParams.get('id'); // lấy ID sản phẩm từ URL

// 👉 Danh sách sản phẩm tùy chỉnh (nếu không có trong API)
const customProducts = [
  {
    id: 100000000000000,
    title: "iPhone 17 Pro Max",
    category: "smartphones",
    description:
      "iPhone 17 Pro Max sở hữu màn hình OLED 6.9 inch siêu sáng, chip A19 Pro mạnh mẽ, cụm 3 camera 48MP với zoom quang 8x và quay video Dolby Vision. Thiết kế mới, pin lớn 5088mAh, chống nước IP68 – tất cả tạo nên trải nghiệm đỉnh cao.",
    price: 1190,
    thumbnail: "iphone-do-nentrang.png",
  },
];

// 👉 Hàm lấy sản phẩm theo ID
async function getProductById(id) {
  const customProduct = customProducts.find((p) => p.id == id);
  if (customProduct) return customProduct;

  try {
    const res = await fetch(`https://dummyjson.com/products/${id}`);
    if (res.ok) {
      const product = await res.json();
      return product;
    }
  } catch (error) {
    console.error("Lỗi khi fetch sản phẩm:", error);
  }

  return null;
}

// 👉 Hiển thị chi tiết sản phẩm
function showProduct(product) {
  const img = document.getElementById("product-image");
  if (!img) return;

  img.src = product.thumbnail || product.images?.[0];
  document.getElementById("product-name").textContent = product.title;
  document.getElementById("product-description").textContent =
    product.description || "Không có mô tả";
  document.getElementById("product-type").textContent = `Phân loại: ${product.category}`;
  document.getElementById("product-price").textContent = `Giá: ${product.price} USD`;

  // === Thêm vào giỏ hàng bằng Firestore ===
  const addBtn = document.getElementById("add-to-cart-btn");
  if (addBtn) {
    addBtn.onclick = function () {
      addToCartFirestore(product);
    };
  }

  // === Gợi ý sản phẩm liên quan ===
  fetchRelatedProducts(product);
}

// 👉 Gợi ý sản phẩm liên quan
async function fetchRelatedProducts(product) {
  const relatedContainer = document.getElementById("related-list");
  if (!relatedContainer) return;

  relatedContainer.innerHTML = "";

  try {
    const res = await fetch(`https://dummyjson.com/products/category/${product.category}`);
    const data = await res.json();
    const related = data.products.filter((p) => p.id != product.id).slice(0, 0);

    for (let r of related) {
      const card = document.createElement("a");
      card.href = `TRANGCHITIET.html?id=${r.id}`;
      card.className = "related-card";
      card.innerHTML = `
        <img src="${r.thumbnail}" alt="${r.title}">
        <h4>${r.title}</h4>
        <p>${r.price} USD</p>
      `;
      relatedContainer.appendChild(card);
    }
  } catch (error) {
    relatedContainer.innerHTML = "<p>Không thể tải sản phẩm liên quan</p>";
  }
}

// 👉 Khởi chạy khi vào trang
getProductById(productId).then((product) => {
  if (product) {
    showProduct(product);
  } else {
    document.querySelector(".product-detail").innerHTML = `
      <h2>Sản phẩm không tồn tại</h2>
      <p>Không tìm thấy sản phẩm với ID: ${productId}</p>
      <a href="SANPHAM.html" style="color: #d92626;">← Quay lại trang sản phẩm</a>
    `;
  }
});
