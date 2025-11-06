let product_list = [];
let filtered_list = [];

function getCategory(name) {
  name = name.toLowerCase();
  if (name.includes("boot")) return "Boots";
  if (name.includes("oxford") || name.includes("dress") || name.includes("formal")) return "Giày tây";
  return "Sneakers";
}

// Lấy dữ liệu sản phẩm ngẫu nhiên từ API
Promise.all([
  fetch("https://dummyjson.com/products/category/smartphones").then(res => res.json()),
  fetch("https://dummyjson.com/products/category/laptops").then(res => res.json())
])
.then(responses => {
  // Gộp sản phẩm từ 2 danh mục
  let allProducts = [];
  responses.forEach(response => {
    if (response.products) {
      allProducts = allProducts.concat(response.products);
    }
  });
  
  // Trộn ngẫu nhiên và lấy 20 sản phẩm đầu tiên
  product_list = allProducts
    .sort(() => Math.random() - 0.5)
    .slice(0, 20)
    .map(product => ({
      id: product.id,
      title: product.title,
      price: product.price,
      image: product.thumbnail,
      category: product.category
    }));
  
  filtered_list = product_list;
  render();
})
.catch(error => {
  console.error("Lỗi khi tải sản phẩm:", error);
  // Dữ liệu mẫu nếu API không hoạt động
  product_list = [
    {
      id: 100000000000000,
      title: "iPhone 17 Pro Max",
      price: 1190,
      image: "iphone-do.png",
      category: "smartphones"
    },
    {
      id: 1,
      title: "iPhone 9",
      price: 549,
      image: "https://cdn.dummyjson.com/product-images/1/thumbnail.jpg",
      category: "smartphones"
    },
    {
      id: 6,
      title: "MacBook Pro",
      price: 1749,
      image: "https://cdn.dummyjson.com/product-images/6/thumbnail.png",
      category: "laptops"
    }
  ];
  filtered_list = product_list;
  render();
});

    function render() {
        var container = document.getElementById('spnb')
        container.innerHTML = '';
        for (i of filtered_list.slice(0, 3)) {
            var a = document.createElement('a')
            //Đặt các thuộc tính cho thẻ a vừa tạo 
            a.href = `TRANGCHITIET.html?id=${i.id}`
            a.className = 'trending-item' //đặt class như trong html
            a.innerHTML = `<div class="featured-card" data-product-id="${i.id}">
                    <div class="card-image">
                        <img src="${i.image}" alt="${i.title}">
                        
                        <div class="card-actions">
                            <button class="action-btn wishlist-btn" data-product-id="${i.id}">
                                <i class="fas fa-heart"></i>
                            </button>
                            <button class="action-btn quick-view-btn" data-product-id="${i.id}">
                                <i class="fas fa-eye"></i>
                            </button>
                        </div>
                    </div>
                    <div class="card-content">
                        <div class="card-category">${i.category}</div>
                        <h3>${i.title}</h3>
                        <div class="card-rating">
                            <div class="stars">
                                <i class="fas fa-star"></i>
                                <i class="fas fa-star"></i>
                                <i class="fas fa-star"></i>
                                <i class="fas fa-star"></i>
                                <i class="fas fa-star"></i>
                            </div>    
                            <div class="card-bottom">
                                <div class="card-price">
                                    <span class="new-price">${i.price} USD</span>
                                </div>
                                <button class="add-to-cart-btn" data-product-id="${i.id}" onclick="event.stopPropagation(); addToCart(${i.id})">
                                    <i class="fas fa-cart-plus"></i>
                                    Thêm vào giỏ
                                </button>
                            </div>
                        </div>
                    </div>
                </div> `
            container.appendChild(a)            
        }
    }

    // Hàm thêm sản phẩm vào giỏ hàng
    function addToCart(productId) {
        let Current_user_info = localStorage.getItem("Current User Info");
        let user = JSON.parse(Current_user_info);
        let username = user?.Name || "Khách";
        let key = `Cart_${username}`;

        let cart = JSON.parse(localStorage.getItem(key)) || [];
        let product = product_list.find(p => p.id == productId);

        if (product) {
            let existing = cart.find(item => item.id == productId);
            if (existing) {
                existing.quantity += 1;
            } else {
                cart.push({
                    id: product.id,
                    name: product.title,
                    img: product.image,
                    price: product.price,
                    quantity: 1
                });
            }

            localStorage.setItem(key, JSON.stringify(cart));
            alert("Đã thêm " + product.title + " vào giỏ hàng!");
        }
    }

  
// Thêm logic xử lý filter buttons
window.onload = function() {
    const tatca = document.getElementById("btn-tatca");
    const smartphone = document.getElementById("btn-smartphone"); // Sneakers
    const laptop = document.getElementById("btn-laptop"); // Giày tây

    // Gán style mặc định cho tất cả nút
    [tatca, smartphone, laptop].forEach(btn => {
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

    // Set active state cho button "Tất cả" mặc định
    if (tatca) {
        tatca.style.backgroundColor = "red";
    }

    // Gắn sự kiện click
    if (tatca) {
        tatca.onclick = () => {
            filtered_list = [...product_list];
            render();
            smartphone.style.backgroundColor = "#ff8b8bff";
            tatca.style.backgroundColor = "red";
            laptop.style.backgroundColor = "#ff8b8bff";
        };
    }

    if (smartphone) {
        smartphone.onclick = () => {
            filtered_list = product_list.filter(p => p.category === "smartphones");
            render();
            smartphone.style.backgroundColor = "red";
            tatca.style.backgroundColor = "#ff8b8bff";
            laptop.style.backgroundColor = "#ff8b8bff";
        };
    }

    if (laptop) {
        laptop.onclick = () => {
            filtered_list = product_list.filter(p => p.category === "laptops");
            render();
            smartphone.style.backgroundColor = "#ff8b8bff";
            tatca.style.backgroundColor = "#ff8b8bff";
            laptop.style.backgroundColor = "red";
        };
    }
};