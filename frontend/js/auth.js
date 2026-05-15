

let currentUser = null;

function checkAuth() {
    const userJson = sessionStorage.getItem('currentUser');
    if (userJson) {
        currentUser = JSON.parse(userJson);
        updateAuthUI();
        return currentUser;
    }
    updateGuestUI();
    return null;
}

function getUserDisplayName(user) {
    if (!user) return 'Khách';
    if (user.full_name && user.full_name !== 'undefined') return user.full_name;
    if (user.username && user.username !== 'undefined') return user.username;
    if (user.email) return user.email.split('@')[0];
    return 'Người dùng';
}

function updateAuthUI() {
    const container = document.getElementById('authButtons');
    if (!container) return;
    
    const displayName = getUserDisplayName(currentUser);
    let dashboardLink = '/profile.html';
    
    if (currentUser.role === 'admin') dashboardLink = '/admin/dashboard.html';
    else if (currentUser.role === 'employer') dashboardLink = '/employer/dashboard.html';
    
    container.innerHTML = `
        <div class="user-menu">
            <span class="user-greeting" onclick="window.location.href='${dashboardLink}'">👋 Xin chào, <strong>${displayName}</strong></span>
            <button class="btn-profile" onclick="window.location.href='${dashboardLink}'">📊 Bảng điều khiển</button>
            <button class="btn-logout" onclick="logout()">🚪 Đăng xuất</button>
        </div>
    `;
}

function updateGuestUI() {
    const container = document.getElementById('authButtons');
    if (!container) return;
    
    container.innerHTML = `
        <button class="btn-login" onclick="window.location.href='login.html'">Đăng nhập</button>
        <button class="btn-register" onclick="window.location.href='register.html'">Đăng ký</button>
    `;
}

async function login(email, password) {
    try {
        const data = await authAPI.login(email, password);
        if (data.access) {
            setAuthToken(data.access);
            sessionStorage.setItem('currentUser', JSON.stringify(data.user));
            currentUser = data.user;
            showToast(`👋 Chào mừng ${data.user.full_name || data.user.username}!`, 'success');
            
            setTimeout(() => {
                if (data.user.role === 'admin') {
                    window.location.href = 'admin/dashboard.html';
                } else if (data.user.role === 'employer') {
                    window.location.href = 'employer/dashboard.html';
                } else {
                    window.location.href = 'index.html';
                }
            }, 1000);
        }
        return true;
    } catch (error) {
        showToast(error.message || 'Email hoặc mật khẩu không đúng!', 'error');
        return false;
    }
}

async function register(userData) {
    try {
        await authAPI.register(userData);
        showToast('Đăng ký thành công! Vui lòng đăng nhập.', 'success');
        setTimeout(() => window.location.href = 'login.html', 1500);
        return true;
    } catch (error) {
        showToast(error.message || 'Đăng ký thất bại!', 'error');
        return false;
    }
}

function logout() {
    authAPI.logout();
    sessionStorage.removeItem('currentUser');
    currentUser = null;
    showToast('Đã đăng xuất!', 'info');
    setTimeout(() => window.location.href = 'index.html', 1000);
}

function requireAuth() {
    if (!currentUser && !checkAuth()) {
        showToast('Vui lòng đăng nhập để tiếp tục', 'warning');
        setTimeout(() => window.location.href = 'login.html', 1000);
        return false;
    }
    return true;
}

// Khởi tạo
document.addEventListener('DOMContentLoaded', checkAuth);

window.login = login;
window.register = register;
window.logout = logout;
window.requireAuth = requireAuth;
window.checkAuth = checkAuth;
window.getUserDisplayName = getUserDisplayName;