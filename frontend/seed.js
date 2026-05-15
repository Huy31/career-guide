const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/User');
const Job = require('./models/Job');
const Application = require('./models/Application');
const SavedJob = require('./models/SavedJob');

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Job.deleteMany({});
    await Application.deleteMany({});
    await SavedJob.deleteMany({});
    console.log('🗑️ Cleared existing data');

    // Hash passwords
    const adminPassword = await bcrypt.hash('admin123', 10);
    const employerPassword = await bcrypt.hash('123456', 10);
    const userPassword = await bcrypt.hash('123456', 10);

    // Create users
    const admin = await User.create({
      email: 'admin@careerguide.vn',
      username: 'admin',
      full_name: 'Quản trị viên',
      password: adminPassword,
      role: 'admin',
      phone: '0123456789',
      address: 'Hà Nội',
      bio: 'Quản trị viên hệ thống',
      skills: ['Management'],
      is_active: true
    });

    const employer = await User.create({
      email: 'employer@fpt.com',
      username: 'fpt',
      full_name: 'FPT Software',
      password: employerPassword,
      role: 'employer',
      company_name: 'FPT Software',
      phone: '02437689999',
      address: 'Hà Nội',
      bio: 'Công ty phần mềm hàng đầu Việt Nam',
      is_active: true
    });

    const user = await User.create({
      email: 'user@example.com',
      username: 'user',
      full_name: 'Nguyễn Văn A',
      password: userPassword,
      role: 'user',
      phone: '0987654321',
      address: 'Hà Nội',
      bio: 'Sinh viên năm 3 ngành HTTT',
      skills: ['Python', 'SQL', 'Java'],
      is_active: true
    });

    console.log('✅ Created users');

    // Create jobs
    const jobs = await Job.insertMany([
      {
        title: 'Senior Business Analyst',
        description: 'Phân tích nghiệp vụ, thu thập yêu cầu từ khách hàng, viết tài liệu đặc tả, phối hợp với team phát triển.',
        requirements: '5+ năm kinh nghiệm BA, thành thạo SQL, UML, Agile, tiếng Anh lưu loát.',
        benefits: 'Lương thưởng hấp dẫn, bảo hiểm sức khỏe cao cấp, 13 tháng lương.',
        category: 'ba',
        type: 'fulltime',
        level: 'senior',
        location: 'Hà Nội',
        salary_display: '25-35 triệu',
        skills: ['SQL', 'UML', 'Agile', 'English'],
        company_id: employer._id,
        company_name: 'FPT Software',
        views: 245,
        applications_count: 18,
        is_active: true,
        is_urgent: true
      },
      {
        title: 'Junior Java Developer',
        description: 'Phát triển ứng dụng Java, viết unit test, sửa lỗi, tham gia code review.',
        requirements: 'Tốt nghiệp CNTT, có kiến thức Java, Spring Boot, MySQL, Git.',
        benefits: 'Mentor 1-1, đào tạo chuyên sâu, cơ hội thăng tiến nhanh.',
        category: 'dev',
        type: 'fulltime',
        level: 'junior',
        location: 'Hà Nội',
        salary_display: '12-16 triệu',
        skills: ['Java', 'Spring Boot', 'MySQL', 'Git'],
        company_id: employer._id,
        company_name: 'FPT Software',
        views: 189,
        applications_count: 25,
        is_active: true,
        is_urgent: false
      },
      {
        title: 'Automation Tester',
        description: 'Xây dựng và duy trì framework automation test, viết test script, báo cáo bug.',
        requirements: 'Có kinh nghiệm Selenium, Java/Python, hiểu biết về CI/CD.',
        benefits: 'Làm việc với công nghệ mới, khóa đào tạo automation nâng cao.',
        category: 'tester',
        type: 'fulltime',
        level: 'middle',
        location: 'TP. Hồ Chí Minh',
        salary_display: '18-25 triệu',
        skills: ['Selenium', 'Java', 'Jenkins', 'Git'],
        company_id: employer._id,
        company_name: 'FPT Software',
        views: 156,
        applications_count: 12,
        is_active: true,
        is_urgent: true
      },
      {
        title: 'Frontend Developer (ReactJS)',
        description: 'Xây dựng giao diện web với ReactJS, tối ưu hiệu suất, phối hợp với backend.',
        requirements: 'Thành thạo ReactJS, TypeScript, HTML/CSS, Redux.',
        benefits: 'Môi trường trẻ trung, laptop cấu hình cao, làm việc hybrid.',
        category: 'dev',
        type: 'fulltime',
        level: 'middle',
        location: 'Đà Nẵng',
        salary_display: '15-22 triệu',
        skills: ['ReactJS', 'TypeScript', 'Redux', 'Tailwind'],
        company_id: employer._id,
        company_name: 'FPT Software',
        views: 312,
        applications_count: 20,
        is_active: true,
        is_urgent: false
      },
      {
        title: 'Database Administrator (DBA)',
        description: 'Quản trị hệ thống database, tối ưu query, backup và recovery, monitor performance.',
        requirements: 'Thành thạo SQL Server/Oracle, có kinh nghiệm performance tuning.',
        benefits: 'Bảo hiểm cao cấp, thưởng theo dự án.',
        category: 'dba',
        type: 'fulltime',
        level: 'senior',
        location: 'Hà Nội',
        salary_display: '20-30 triệu',
        skills: ['SQL Server', 'Oracle', 'Performance Tuning'],
        company_id: employer._id,
        company_name: 'FPT Software',
        views: 98,
        applications_count: 8,
        is_active: true,
        is_urgent: true
      },
      {
        title: 'Project Manager',
        description: 'Quản lý dự án phần mềm, lập kế hoạch, theo dõi tiến độ, quản lý team.',
        requirements: 'Có kinh nghiệm quản lý dự án, hiểu Agile/Scrum, có chứng chỉ PMP là lợi thế.',
        benefits: 'Lương thưởng hấp dẫn, cổ phiếu công ty, du lịch nước ngoài.',
        category: 'pm',
        type: 'fulltime',
        level: 'senior',
        location: 'Hà Nội',
        salary_display: '35-50 triệu',
        skills: ['Agile', 'Scrum', 'PMP', 'Jira'],
        company_id: employer._id,
        company_name: 'FPT Software',
        views: 423,
        applications_count: 15,
        is_active: true,
        is_urgent: false
      }
    ]);

    console.log('✅ Created jobs');

    // Create applications
    await Application.insertMany([
      { job_id: jobs[0]._id, job_title: jobs[0].title, user_id: user._id, user_name: user.full_name, status: 'pending' },
      { job_id: jobs[1]._id, job_title: jobs[1].title, user_id: user._id, user_name: user.full_name, status: 'approved' },
      { job_id: jobs[2]._id, job_title: jobs[2].title, user_id: user._id, user_name: user.full_name, status: 'pending' }
    ]);

    console.log('✅ Created applications');

    // Create saved jobs
    await SavedJob.insertMany([
      { job_id: jobs[0]._id, user_id: user._id },
      { job_id: jobs[3]._id, user_id: user._id }
    ]);

    console.log('✅ Created saved jobs');
    console.log('🎉 Seed completed successfully!');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error);
    process.exit(1);
  }
}

seed();
