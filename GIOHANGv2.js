// Import Firebase
import { initializeApp, getApps } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getFirestore, doc, getDoc, setDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

// Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyAIMbH-r-WiTEiBmASjRi9Uq6dp6aQ_qR4",
  authDomain: "spckjsi-cuong.firebaseapp.com",
  projectId: "spckjsi-cuong",
  storageBucket: "spckjsi-cuong.firebasestorage.app",
  messagingSenderId: "645650067069",
  appId: "1:645650067069:web:05564dc7355e3d8171cb14",
  measurementId: "G-LY8HB79BTH"
};

// Khởi tạo Firebase (tránh khởi tạo nhiều lần)
let app;
if (!getApps().length) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApps()[0];
}

const db = getFirestore(app);
const auth = getAuth(app);

const queryParams = new URLSearchParams(window.location.search);
const productId = queryParams.get('id');

// Danh sách sản phẩm tùy chỉnh
const customProducts = [
  {
    id: 100000000000000,
    title: "iPhone 17 Pro Max",
    category: "smartphones",
    description: "iPhone 17 Pro Max sở hữu màn hình OLED 6.9 inch siêu sáng, chip A19 Pro mạnh mẽ, cụm 3 camera 48MP với zoom quang 8x và quay video Dolby Vision. Thiết kế mới, pin lớn 5088mAh, chống nước IP68 – tất cả tạo nên trải nghiệm đỉnh cao.",
    price: 1190,
    thumbnail: "iphone-do-nentrang.png"
  },
];

// ===== HÀM LẤY USERNAME TỪ USER =====
function getUsernameFromUser(user) {
    if (user.displayName) {
        return user.displayName;
    }
    return user.email.split('@')[0];
}

// ===== HÀM THÊM VÀO GIỎ HÀNG FIRESTORE =====
async function addToCartFirestore(product) {
    console.log("🛒 Bắt đầu thêm sản phẩm vào giỏ...");
    console.log("📦 Sản phẩm:", product);
    
    const user = auth.currentUser;
    console.log("👤 User hiện tại:", user);
    
    if (!user) {
        alert("Bạn cần đăng nhập trước khi thêm sản phẩm");
        window.location.href = "TAIKHOAN.html";
        return;
    }
    
    try {
        const username = getUsernameFromUser(user);
        console.log("👤 Username:", username);
        
        const cartRef = doc(db, "carts", username);
        console.log("📍 Cart reference:", cartRef.path);
        
        const cartSnap = await getDoc(cartRef);
        console.log("📦 Giỏ hàng hiện tại:", cartSnap.exists() ? cartSnap.data() : "Chưa có");
        
        let cartItems = [];
        if (cartSnap.exists()) {
            cartItems = cartSnap.data().items || [];
        }
        
        console.log("📊 Số sản phẩm trong giỏ trước khi thêm:", cartItems.length);
        
        // Kiểm tra sản phẩm đã có trong giỏ chưa
        const existingIndex = cartItems.findIndex(item => item.id == product.id);
        
        if (existingIndex !== -1) {
            // Tăng số lượng
            cartItems[existingIndex].quantity += 1;
            console.log("✅ Tăng số lượng sản phẩm:", cartItems[existingIndex]);
        } else {
            // Thêm sản phẩm mới
            const newItem = {
                id: product.id,
                name: product.title,
                img: product.thumbnail || product.images?.[0],
                price: product.price,
                quantity: 1
            };
            cartItems.push(newItem);
            console.log("✅ Thêm sản phẩm mới:", newItem);
        }
        
        console.log("💾 Chuẩn bị lưu vào Firestore...");
        console.log("📊 Tổng số sản phẩm sau khi thêm:", cartItems.length);
        
        // Lưu vào Firestore
        await setDoc(cartRef, {
            username: username,
            items: cartItems,
            updatedAt: new Date().toISOString()
        });
        
        console.log("✅ Đã lưu thành công vào Firestore!");
        alert("Đã thêm " + product.title + " vào giỏ hàng!");
        
    } catch (error) {
        console.error("❌ Lỗi khi thêm vào giỏ:", error);
        console.error("❌ Error code:", error.code);
        console.error("❌ Error message:", error.message);
        alert(`Lỗi: ${error.message}\n\nKiểm tra Console để biết chi tiết`);
    }
}

// ===== HÀM LẤY SẢN PHẨM THEO ID =====
async function getProductById(id) {
  const customProduct = customProducts.find(p => p.id == id);
  if (customProduct) {
    return customProduct;
  }
  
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

// ===== HIỂN THỊ CHI TIẾT SẢN PHẨM (CHỈ CHẠY TRÊN TRANG CHI TIẾT) =====
function showProduct(product) {
  const productImage = document.getElementById('product-image');
  if (!productImage) return; // Không phải trang chi tiết
  
  productImage.src = product.thumbnail || product.images?.[0];
  document.getElementById('product-name').textContent = product.title;
  document.getElementById('product-description').textContent = product.description || "Không có mô tả";
  document.getElementById('product-type').textContent = `Phân loại: ${product.category}`;
  document.getElementById('product-price').textContent = `Giá: ${product.price} USD`;

  const addBtn = document.getElementById('add-to-cart-btn');
  if (addBtn) {
    addBtn.onclick = function () {
      addToCartFirestore(product);
    };
  }

  fetchRelatedProducts(product);
}

// ===== FETCH SẢN PHẨM LIÊN QUAN =====
async function fetchRelatedProducts(product) {
  const relatedContainer = document.getElementById('related-list');
  if (!relatedContainer) return;
  
  relatedContainer.innerHTML = '';

  if (customProducts.find(p => p.id == product.id)) {
    try {
      const res = await fetch(`https://dummyjson.com/products/category/${product.category}`);
      const data = await res.json();
      const related = data.products.slice(0, 3);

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

// ===== HIỂN THỊ GIỎ HÀNG (CHỈ CHẠY TRÊN TRANG GIỎ HÀNG) =====
async function displayCart() {
    const sanphamgiohang = document.getElementById("sanpham_giohang");
    if (!sanphamgiohang) return; // Không phải trang giỏ hàng
    
    const user = auth.currentUser;
    
    if (!user) {
        alert("Bạn cần đăng nhập để xem giỏ hàng");
        window.location.href = "TAIKHOAN.html";
        return;
    }
    
    try {
        console.log("🔍 Bắt đầu tải giỏ hàng...");
        const username = getUsernameFromUser(user);
        console.log("👤 Username:", username);
        
        const cartRef = doc(db, "carts", username);
        console.log("📦 Đang lấy dữ liệu từ Firestore...");
        
        const cartSnap = await getDoc(cartRef);
        console.log("✅ Đã lấy dữ liệu:", cartSnap.exists());
        
        const tongCongDiv = document.querySelector(".TC");
        
        // Xóa nội dung cũ
        sanphamgiohang.innerHTML = '';
        
        if (!cartSnap.exists() || !cartSnap.data().items || cartSnap.data().items.length === 0) {
            console.log("📭 Giỏ hàng trống");
            const emptyMsg = document.createElement('p');
            emptyMsg.style.textAlign = 'center';
            emptyMsg.style.padding = '2rem';
            emptyMsg.style.color = '#666';
            emptyMsg.style.fontSize = '18px';
            emptyMsg.textContent = 'Giỏ hàng trống';
            sanphamgiohang.appendChild(emptyMsg);
            
            if (tongCongDiv) {
                tongCongDiv.textContent = 'Tổng Cộng: 0 USD';
            }
            return;
        }
        
        const cartItems = cartSnap.data().items;
        console.log("🛒 Số sản phẩm trong giỏ:", cartItems.length);
        let tongCong = 0;
        
        cartItems.forEach((sp) => {
            const itemDiv = document.createElement('div');
            itemDiv.className = 'trending-item';
            itemDiv.innerHTML = `
                <div class="cart-item">
                    <img src="${sp.img}" alt="Sản phẩm" />
                    <div class="item-details">
                        <h3>${sp.name}</h3>
                        <p>Giá: ${sp.price} USD</p>
                        <div>Số Lượng: ${sp.quantity}</div>
                    </div>
                    <button class="remove-btn" data-id="${sp.id}">Xóa</button>
                </div>
            `;
            
            tongCong += sp.price * sp.quantity;
            
            // Gắn sự kiện xóa
            const removeBtn = itemDiv.querySelector(".remove-btn");
            removeBtn.addEventListener("click", async function() {
                await removeFromCart(sp.id, username);
            });
            
            sanphamgiohang.appendChild(itemDiv);
        });
        
        if (tongCongDiv) {
            tongCongDiv.textContent = `Tổng Cộng: ${tongCong} USD`;
        }
        
        console.log("✅ Hiển thị giỏ hàng thành công!");
        
    } catch (error) {
        console.error("❌ Lỗi chi tiết:", error);
        console.error("❌ Error code:", error.code);
        console.error("❌ Error message:", error.message);
        
        // Hiển thị lỗi cụ thể
        alert(`Lỗi: ${error.code || error.message}\n\nVui lòng kiểm tra:\n1. Đã cấu hình Firestore Rules?\n2. Đã đăng nhập?\n3. Xem Console (F12) để biết chi tiết`);
    }
}

// ===== HÀM XÓA SẢN PHẨM KHỎI GIỎ HÀNG =====
async function removeFromCart(productId, username) {
    try {
        const cartRef = doc(db, "carts", username);
        const cartSnap = await getDoc(cartRef);
        
        if (!cartSnap.exists()) return;
        
        let cartItems = cartSnap.data().items || [];
        const itemIndex = cartItems.findIndex(item => item.id == productId);
        
        if (itemIndex !== -1) {
            if (cartItems[itemIndex].quantity > 1) {
                cartItems[itemIndex].quantity -= 1;
            } else {
                cartItems.splice(itemIndex, 1);
            }
            
            await setDoc(cartRef, {
                username: username,
                items: cartItems,
                updatedAt: new Date().toISOString()
            });
            
            // Reload giỏ hàng
            displayCart();
        }
        
    } catch (error) {
        console.error("Lỗi khi xóa sản phẩm:", error);
        alert("Có lỗi xảy ra khi xóa sản phẩm");
    }
}

// ===== KHỞI CHẠY =====
console.log("🚀 GIOHANGv2.js đã được load");

onAuthStateChanged(auth, (user) => {
    console.log("🔐 Auth state changed, User:", user ? user.email : "Chưa đăng nhập");
    
    if (user) {
        console.log("✅ User đã đăng nhập:", getUsernameFromUser(user));
        
        // Nếu có element #sanpham_giohang => trang giỏ hàng
        if (document.getElementById("sanpham_giohang")) {
            console.log("📍 Đang ở trang giỏ hàng");
            displayCart();
        }
        
        // Nếu có productId => trang chi tiết
        if (productId) {
            console.log("📍 Đang ở trang chi tiết sản phẩm, ID:", productId);
            getProductById(productId).then(product => {
                if (product) {
                    console.log("✅ Đã tìm thấy sản phẩm:", product.title);
                    showProduct(product);
                    window.product = product;
                } else {
                    console.log("❌ Không tìm thấy sản phẩm");
                    const detailContainer = document.querySelector('.product-detail');
                    if (detailContainer) {
                        detailContainer.innerHTML = `
                            <h2>Sản phẩm không tồn tại</h2>
                            <p>Không tìm thấy sản phẩm với ID: ${productId}</p>
                            <a href="SANPHAM.html" style="color: #d92626;">← Quay lại trang sản phẩm</a>
                        `;
                    }
                }
            });
        }
    } else {
        console.log("❌ User chưa đăng nhập");
        // Nếu chưa đăng nhập và đang ở trang giỏ hàng
        if (document.getElementById("sanpham_giohang")) {
            alert("Vui lòng đăng nhập để xem giỏ hàng");
            window.location.href = "TAIKHOAN.html";
        }
    }
});

export { addToCartFirestore };

// Export
window.addToCartFirestore = addToCartFirestore;
window.displayCart = displayCart;