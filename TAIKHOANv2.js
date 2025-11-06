// Import Firebase modules (thêm vào đầu file HTML trước script này)
// <script type="module">
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { 
    getAuth, 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword,
    onAuthStateChanged,
    signOut,
    updateProfile
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

// Cấu hình Firebase (thay bằng config của bạn)
const firebaseConfig = {
  apiKey: "AIzaSyAIMbH-r-WiTEiBmASjRi9Uq6dp6aQ_qR4",
  authDomain: "spckjsi-cuong.firebaseapp.com",
  projectId: "spckjsi-cuong",
  storageBucket: "spckjsi-cuong.firebasestorage.app",
  messagingSenderId: "645650067069",
  appId: "1:645650067069:web:05564dc7355e3d8171cb14",
  measurementId: "G-LY8HB79BTH"
};

// Khởi tạo Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// DOM Elements
let h1_login = document.getElementById("h1_login");
let h2_login = document.getElementById("h2_login");
let Dang_nhap = document.getElementById("Dangnhap");
let Dang_ky = document.getElementById("Dangky");

let thong_bao1 = document.getElementById("thong_bao1");
let thong_bao3 = document.getElementById("thong_bao3");
let thong_bao4 = document.getElementById("thong_bao4");
let thong_bao5 = document.getElementById("thong_bao5");
let thong_bao7 = document.getElementById("thong_bao7");

let name_dk = document.getElementById("ip1");
let ps_dk = document.getElementById("ip2");
let vps_dk = document.getElementById("ip4");
let name_dn = document.getElementById("ip5");
let ps_dn = document.getElementById("ip7");

let ten_nguoidung = document.getElementById("loginBtn");

// Chuyển đổi giữa form đăng ký và đăng nhập
function taikhoan1() {
    if (h1_login.innerHTML == "Đăng Ký") {
        Dang_ky.style.display = "none";
        Dang_nhap.style.display = "block";
        clearFormErrors();
    }
}

function taikhoan2() {
    if (h2_login.innerHTML == "Đăng Nhập") {
        Dang_ky.style.display = "block";
        Dang_nhap.style.display = "none";
        clearFormErrors();
    }
}


function clearFormErrors() {
    thong_bao1.innerText = "";
    thong_bao3.innerText = "";
    thong_bao4.innerText = "";
    thong_bao5.innerText = "";
    thong_bao7.innerText = "";
    
    name_dk.style.border = "";
    ps_dk.style.border = "";
    vps_dk.style.border = "";
    name_dn.style.border = "";
    ps_dn.style.border = "";
}

async function check1(event) {
    event.preventDefault();
    let du_dk = true;

    if (name_dk.value.length < 3 || name_dk.value.length > 20) {
        thong_bao1.innerText = "**Tên phải từ 3 đến 20 ký tự**";
        name_dk.style.border = "2px solid red";
        du_dk = false;
    } else {
        thong_bao1.innerText = "";
        name_dk.style.border = "";
    }

    // Validate mật khẩu
    if (ps_dk.value.length < 6) {
        thong_bao3.innerText = "**Mật khẩu phải ít nhất 6 ký tự**";
        ps_dk.style.border = "2px solid red";
        du_dk = false;
    } else {
        thong_bao3.innerText = "";
        ps_dk.style.border = "";
    }

    // Validate xác nhận mật khẩu
    if (ps_dk.value !== vps_dk.value) {
        thong_bao4.innerText = "**Mật khẩu xác nhận không đúng**";
        vps_dk.style.border = "2px solid red";
        du_dk = false;
    } else {
        thong_bao4.innerText = "";
        vps_dk.style.border = "";
    }

    if (du_dk) {
        try {
            const email = name_dk.value.trim().toLowerCase() + "@gmail.com";
            
            // Đăng ký với Firebase
            const userCredential = await createUserWithEmailAndPassword(
                auth, 
                email, 
                ps_dk.value
            );
            
            // Cập nhật display name
            await updateProfile(userCredential.user, {
                displayName: name_dk.value.trim()
            });

            alert("Đăng ký thành công! Bạn có thể đăng nhập ngay bây giờ.");
            
            // Chuyển sang form đăng nhập
            Dang_ky.style.display = "none";
            Dang_nhap.style.display = "block";
            
            // Reset form
            name_dk.value = "";
            ps_dk.value = "";
            vps_dk.value = "";
            
        } catch (error) {
            console.error("Lỗi đăng ký:", error);
            
            // Xử lý các lỗi từ Firebase
            if (error.code === 'auth/email-already-in-use') {
                thong_bao1.innerText = "**Tên này đã được sử dụng**";
                name_dk.style.border = "2px solid red";
            } else if (error.code === 'auth/weak-password') {
                thong_bao3.innerText = "**Mật khẩu quá yếu**";
                ps_dk.style.border = "2px solid red";
            } else {
                alert("Lỗi đăng ký: " + error.message);
            }
        }
    }
}

// Hàm đăng nhập với Firebase Authentication
async function check2(event) {
    event.preventDefault();
    
    try {
        // Tạo email từ username
        const email = name_dn.value.trim().toLowerCase() + "@gmail.com";
        
        // Đăng nhập với Firebase
        const userCredential = await signInWithEmailAndPassword(
            auth, 
            email, 
            ps_dn.value
        );
        
        alert("Đăng nhập thành công!");
        
        // Lưu thông tin user vào localStorage (tùy chọn)
        const userInfo = {
            Name: userCredential.user.displayName || name_dn.value.trim(),
            Email: userCredential.user.email,
            UID: userCredential.user.uid
        };
        localStorage.setItem("Current User Info", JSON.stringify(userInfo));
        
        // Chuyển về trang chủ
        window.location.href = "TRANGCHU.html";
        
    } catch (error) {
        console.error("Lỗi đăng nhập:", error);
        
        // Xử lý các lỗi từ Firebase
        if (error.code === 'auth/user-not-found') {
            thong_bao5.innerText = "**Tên đăng nhập không tồn tại**";
            name_dn.style.border = "2px solid red";
        } else if (error.code === 'auth/wrong-password') {
            thong_bao7.innerText = "**Mật khẩu không đúng**";
            ps_dn.style.border = "2px solid red";
        } else if (error.code === 'auth/invalid-credential') {
            thong_bao5.innerText = "**Tên đăng nhập hoặc mật khẩu không đúng**";
            thong_bao7.innerText = "**Tên đăng nhập hoặc mật khẩu không đúng**";
            name_dn.style.border = "2px solid red";
            ps_dn.style.border = "2px solid red";
        } else {
            alert("Lỗi đăng nhập: " + error.message);
        }
    }
}

// Kiểm tra trạng thái đăng nhập
function check_currentuserinfo() {
    onAuthStateChanged(auth, (user) => {
        if (user) {
            // User đã đăng nhập
            const displayName = user.displayName || user.email.split('@')[0];
            
            if (ten_nguoidung) {
                ten_nguoidung.innerHTML = displayName;
                ten_nguoidung.href = "#";
            }
            
            const taikhoanLink = document.getElementById("TAIKHOAN");
            if (taikhoanLink) {
                taikhoanLink.href = "#";
            }
            
            // Lưu vào localStorage
            const userInfo = {
                Name: displayName,
                Email: user.email,
                UID: user.uid
            };
            localStorage.setItem("Current User Info", JSON.stringify(userInfo));
            
        } else {
            // User chưa đăng nhập
            if (ten_nguoidung) {
                ten_nguoidung.innerHTML = "Đăng nhập";
            }
            localStorage.removeItem("Current User Info");
        }
    });
}

// Hàm đăng xuất
async function logout() {
    try {
        await signOut(auth);
        localStorage.removeItem("Current User Info");
        alert("Đã đăng xuất thành công!");
        location.reload();
    } catch (error) {
        console.error("Lỗi đăng xuất:", error);
        alert("Lỗi đăng xuất: " + error.message);
    }
}

// Khởi tạo khi trang load
check_currentuserinfo();

// Export functions để có thể gọi từ HTML
window.taikhoan1 = taikhoan1;
window.taikhoan2 = taikhoan2;
window.check1 = check1;
window.check2 = check2;
window.logout = logout;
// </script>