// Khai báo biến TOÀN CỤC ngay từ đầu
window.product_list = [];
window.filtered_list = [];

window.onload = function () {
  const buttons = [
    document.getElementById("btn-tatca"),
    document.getElementById("btn-smartphone"),
    document.getElementById("btn-laptop")
  ];

  // Gán style mặc định cho tất cả nút
  buttons.forEach(btn => {
    if (btn) {
      btn.style.padding = "10px 20px";
      btn.style.margin = "5px 10px 50px 10px";
      btn.style.border = "1px solid #ccc";
      btn.style.borderRadius = "6px";
      btn.style.backgroundColor = "#ff8b8bff";
      btn.style.color = "#ffffffff";
      btn.style.cursor = "pointer";
      btn.style.fontWeight = "bold";
    }
  });

  const tatca = document.getElementById("btn-tatca");
  const smartphone = document.getElementById("btn-smartphone");
  const laptop = document.getElementById("btn-laptop");

  if (tatca) tatca.style.backgroundColor = "red";

  // Sản phẩm tùy chỉnh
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

  function getCategory(cat) {
    cat = cat.toLowerCase();
    if (cat.includes("smartphone")) return "smartphones";
    if (cat.includes("laptop")) return "laptops";
    return "Khác";
  }

  function render() {
    const container = document.getElementById('spnb');
    if (!container) return;
    
    container.innerHTML = '';
    
    for (let i of window.filtered_list) {
      const a = document.createElement('a');
      a.href = `TRANGCHITIET.html?id=${i.id}`;
      a.className = 'trending-item';
      a.innerHTML = `
        <div class="featured-card">
          <div class="card-image">
            <img src="${i.image || i.thumbnail}" alt="${i.title}">
            <div class="card-actions">
              <button class="action-btn wishlist-btn"><i class="fas fa-heart"></i></button>
              <button class="action-btn quick-view-btn"><i class="fas fa-eye"></i></button>
            </div>
          </div>
          <div class="card-content">
            <div class="card-category">${i.category}</div>
            <h3>${i.title}</h3>
            <div class="card-rating">
              <div class="stars">
                <i class="fas fa-star"></i><i class="fas fa-star"></i>
                <i class="fas fa-star"></i><i class="fas fa-star"></i>
                <i class="fas fa-star"></i>
              </div>
            </div>
            <div class="card-price">
              <span class="new-price">${i.price} USD</span>
            </div>
            <button class="add-to-cart-btn" onclick="event.preventDefault(); addToCart(${i.id})">
              <i class="fas fa-cart-plus"></i> Thêm vào giỏ
            </button>
          </div>
        </div>
      `;
      container.appendChild(a);
    }
    
    console.log('Đã render', window.filtered_list.length, 'sản phẩm');
  }

  // Hàm thêm vào giỏ hàng
  window.addToCart = function(productId) {
    let Current_user_info = localStorage.getItem("Current User Info");
    
    if (!Current_user_info) {
      alert("Bạn cần đăng nhập trước khi thêm sản phẩm");
      window.location.href = "TAIKHOAN.html";
      return;
    }
    
    let user = JSON.parse(Current_user_info);
    let username = user.Name;
    let key = `Cart_${username}`;
    let cart = JSON.parse(localStorage.getItem(key)) || [];
    let product = window.product_list.find(p => p.id == productId);
    
    if (product) {
      let existing = cart.find(item => item.id == productId);
      if (existing) {
        existing.quantity += 1;
      } else {
        cart.push({
          id: product.id,
          name: product.title,
          img: product.image || product.thumbnail,
          price: product.price,
          quantity: 1
        });
      }
      localStorage.setItem(key, JSON.stringify(cart));
      alert("Đã thêm " + product.title + " vào giỏ hàng!");
    }
  };

  // Fetch sản phẩm từ API
  async function fetchProducts() {
    try {
      const categories = ['smartphones', 'laptops'];
      let items = [];

      for (let cat of categories) {
        const res = await fetch(`https://dummyjson.com/products/category/${cat}`);
        const data = await res.json();
        items = items.concat(data.products.map(p => ({
          id: p.id,
          title: p.title,
          price: p.price,
          thumbnail: p.thumbnail,
          image: p.thumbnail,
          category: cat
        })));
      }

      // Gán vào biến TOÀN CỤC
      window.product_list = [...customProducts, ...items];
      window.filtered_list = [...window.product_list];
      
      console.log('Đã load', window.product_list.length, 'sản phẩm');
      console.log('product_list:', window.product_list);
      
      render();
      
      // Thông báo cho TIMKIEM.js rằng dữ liệu đã sẵn sàng
      window.productsLoaded = true;
      
    } catch (err) {
      console.error("Lỗi khi gọi API:", err);
      // Nếu API lỗi, chỉ dùng custom products
      window.product_list = [...customProducts];
      window.filtered_list = [...window.product_list];
      render();
    }
  }

  fetchProducts();

  // Gắn sự kiện lọc
  if (tatca) {
    tatca.onclick = () => {
      window.filtered_list = [...window.product_list];
      render();
      if (smartphone) smartphone.style.backgroundColor = "#ff8b8bff";
      tatca.style.backgroundColor = "red";
      if (laptop) laptop.style.backgroundColor = "#ff8b8bff";
    };
  }

  if (smartphone) {
    smartphone.onclick = () => {
      window.filtered_list = window.product_list.filter(p => p.category === "smartphones");
      render();
      smartphone.style.backgroundColor = "red";
      if (tatca) tatca.style.backgroundColor = "#ff8b8bff";
      if (laptop) laptop.style.backgroundColor = "#ff8b8bff";
    };
  }

  if (laptop) {
    laptop.onclick = () => {
      window.filtered_list = window.product_list.filter(p => p.category === "laptops");
      render();
      if (smartphone) smartphone.style.backgroundColor = "#ff8b8bff";
      if (tatca) tatca.style.backgroundColor = "#ff8b8bff";
      laptop.style.backgroundColor = "red";
    };
  }

  // Export hàm render để TIMKIEM.js có thể gọi
  window.renderProducts = render;
};