async function loadAdminStats() {
    try {
        const stats = await adminAPI.getStats();
        
        if (document.getElementById('totalUsers')) document.getElementById('totalUsers').textContent = stats.total_users || 0;
        if (document.getElementById('totalJobs')) document.getElementById('totalJobs').textContent = stats.total_jobs || 0;
        if (document.getElementById('totalCompanies')) document.getElementById('totalCompanies').textContent = stats.total_companies || 0;
        if (document.getElementById('totalApps')) document.getElementById('totalApps').textContent = stats.total_applications || 0;
        
        // Load recent users
        if (document.getElementById('recentUsers')) {
            const users = await apiRequest('/admin/users/');
            const recentUsers = users.slice(-5).reverse();
            document.getElementById('recentUsers').innerHTML = recentUsers.map(u => `<tr><td>#${u._id}</td><td>${u.full_name || u.username}</td><td>${u.email}</td><td>${u.role === 'admin' ? 'Admin' : u.role === 'employer' ? 'Tuyển dụng' : 'Sinh viên'}</td><td>${formatDate(u.created_at)}</td></tr>`).join('');
        }
        
        // Load recent jobs
        if (document.getElementById('recentJobs')) {
            const jobs = await apiRequest('/admin/jobs/');
            const recentJobs = jobs.slice(-5).reverse();
            document.getElementById('recentJobs').innerHTML = recentJobs.map(j => `<tr><td>#${j._id}</td><td>${j.title}</td><td>${j.company_name}</td><td>${formatDate(j.created_at)}</td><td><span class="status-badge ${j.is_active ? 'active' : 'inactive'}">${j.is_active ? 'Đang tuyển' : 'Đã đóng'}</span></td></tr>`).join('');
        }
    } catch (error) {
        console.error('Failed to load admin stats:', error);
        showToast('Không thể tải dữ liệu', 'error');
    }
}