// Конфигурация API
const API_BASE_URL = 'https://web-basics-api-gagashaggy.msk1.amvera.tech/exam/api';
const API_KEY = 'f54d8b3d-2a8c-315e-a8f2-8dcabfa6436a';

// Массивы для хранения данных
let allCourses = [];
let allTutors = [];

// Переменные для пагинации курсов
let currentCoursePage = 1;
const coursesPerPage = 5;

// Выбранный репетитор
let selectedTutorId = null;

// При загрузке страницы
document.addEventListener('DOMContentLoaded', function() {
    console.log('Страница загружена');
    loadCourses();
    loadTutors();
});

// ==================== КУРСЫ ====================

async function loadCourses() {
    try {
        const response = await fetch(`${API_BASE_URL}/courses?api_key=${API_KEY}`);
        if (!response.ok) {
            throw new Error('Ошибка при загрузке курсов');
        }
        allCourses = await response.json();
        console.log('Курсы загружены:', allCourses);
        renderCourses();
    } catch (error) {
        console.error('Ошибка:', error);
        showAlert('Не удалось загрузить курсы. Попробуйте позже.', 'danger');
    }
}

function renderCourses() {
    const tbody = document.getElementById('coursesTableBody');
    const searchValue = document.getElementById('courseSearch').value.toLowerCase();
    const levelFilter = document.getElementById('courseLevelFilter').value;
    
    // Фильтруем курсы
    let filteredCourses = allCourses.filter(course => {
        const matchesName = course.name.toLowerCase().includes(searchValue);
        const matchesLevel = levelFilter === '' || course.level === levelFilter;
        return matchesName && matchesLevel;
    });
    
    // Пагинация
    const totalPages = Math.ceil(filteredCourses.length / coursesPerPage);
    const startIndex = (currentCoursePage - 1) * coursesPerPage;
    const endIndex = startIndex + coursesPerPage;
    const coursesToShow = filteredCourses.slice(startIndex, endIndex);
    
    tbody.innerHTML = '';
    
    if (coursesToShow.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center">Курсы не найдены</td></tr>';
        renderCoursesPagination(0);
        return;
    }
    
    coursesToShow.forEach((course, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${startIndex + index + 1}</td>
            <td>${course.name}</td>
            <td>${course.teacher}</td>
            <td>${course.level}</td>
            <td>${course.total_length} нед. (${course.week_length} ч/нед)</td>
            <td>${course.course_fee_per_hour} руб/час</td>
            <td>
                <button class="btn btn-primary btn-sm" onclick="openOrderModal(${course.id})">
                    Подать заявку
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
    
    renderCoursesPagination(totalPages);
}

function renderCoursesPagination(totalPages) {
    const pagination = document.getElementById('coursesPagination');
    pagination.innerHTML = '';
    
    if (totalPages <= 1) {
        return;
    }
    
    const prevLi = document.createElement('li');
    prevLi.className = `page-item ${currentCoursePage === 1 ? 'disabled' : ''}`;
    prevLi.innerHTML = `<a class="page-link" href="#" onclick="changeCoursePage(${currentCoursePage - 1}); return false;">Предыдущая</a>`;
    pagination.appendChild(prevLi);
    
    for (let i = 1; i <= totalPages; i++) {
        const li = document.createElement('li');
        li.className = `page-item ${i === currentCoursePage ? 'active' : ''}`;
        li.innerHTML = `<a class="page-link" href="#" onclick="changeCoursePage(${i}); return false;">${i}</a>`;
        pagination.appendChild(li);
    }
    
    const nextLi = document.createElement('li');
    nextLi.className = `page-item ${currentCoursePage === totalPages ? 'disabled' : ''}`;
    nextLi.innerHTML = `<a class="page-link" href="#" onclick="changeCoursePage(${currentCoursePage + 1}); return false;">Следующая</a>`;
    pagination.appendChild(nextLi);
}

function changeCoursePage(page) {
    currentCoursePage = page;
    renderCourses();
}

// Поиск и фильтр курсов
document.getElementById('courseSearch').addEventListener('input', function() {
    currentCoursePage = 1;
    renderCourses();
});

document.getElementById('courseLevelFilter').addEventListener('change', function() {
    currentCoursePage = 1;
    renderCourses();
});

// ==================== РЕПЕТИТОРЫ ====================

async function loadTutors() {
    try {
        const response = await fetch(`${API_BASE_URL}/tutors?api_key=${API_KEY}`);
        if (!response.ok) {
            throw new Error('Ошибка при загрузке репетиторов');
        }
        allTutors = await response.json();
        console.log('Репетиторы загружены:', allTutors);
        
        // Заполняем фильтры
        fillTutorFilters();
        
        // Отображаем репетиторов
        renderTutors();
    } catch (error) {
        console.error('Ошибка:', error);
        showAlert('Не удалось загрузить репетиторов.', 'danger');
    }
}

// Заполняем выпадающие списки фильтра
function fillTutorFilters() {
    const langFilter = document.getElementById('tutorLangFilter');
    const qualFilter = document.getElementById('tutorQualFilter');
    
    // Собираем уникальные языки
    const allLanguages = new Set();
    allTutors.forEach(tutor => {
        tutor.languages_offered.forEach(lang => allLanguages.add(lang));
    });
    
    // Добавляем языки в select
    allLanguages.forEach(lang => {
        const option = document.createElement('option');
        option.value = lang;
        option.textContent = lang;
        langFilter.appendChild(option);
    });
    
    // Уровни квалификации
    const levels = ['Beginner', 'Intermediate', 'Advanced'];
    levels.forEach(level => {
        const option = document.createElement('option');
        option.value = level;
        option.textContent = level;
        qualFilter.appendChild(option);
    });
}

function renderTutors() {
    const tbody = document.getElementById('tutorsTableBody');
    const langFilter = document.getElementById('tutorLangFilter').value;
    const qualFilter = document.getElementById('tutorQualFilter').value;
    const expFilter = document.getElementById('tutorExpFilter').value;
    
    // Фильтруем репетиторов
    let filteredTutors = allTutors.filter(tutor => {
        const matchesLang = langFilter === '' || tutor.languages_offered.includes(langFilter);
        const matchesQual = qualFilter === '' || tutor.language_level === qualFilter;
        const matchesExp = expFilter === '' || tutor.work_experience >= parseInt(expFilter);
        return matchesLang && matchesQual && matchesExp;
    });
    
    tbody.innerHTML = '';
    
    if (filteredTutors.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center">Репетиторы не найдены</td></tr>';
        return;
    }
    
    filteredTutors.forEach(tutor => {
        const row = document.createElement('tr');
        // Подсветка выбранного репетитора
        if (tutor.id === selectedTutorId) {
            row.classList.add('tutor-selected');
        }
        
        row.innerHTML = `
            <td><img src="https://via.placeholder.com/50" alt="Фото" class="rounded-circle"></td>
            <td>${tutor.name}</td>
            <td>${tutor.language_level}</td>
            <td>${tutor.languages_offered.join(', ')}</td>
            <td>${tutor.work_experience}</td>
            <td>${tutor.price_per_hour} руб/час</td>
            <td>
                <button class="btn btn-success btn-sm" onclick="selectTutor(${tutor.id})">
                    Выбрать
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Выбор репетитора
function selectTutor(tutorId) {
    // Если тот же репетитор — снимаем выбор
    if (selectedTutorId === tutorId) {
        selectedTutorId = null;
    } else {
        selectedTutorId = tutorId;
    }
    renderTutors();
    
    if (selectedTutorId) {
        showAlert('Репетитор выбран! Теперь можно оформить заявку.', 'success');
    }
}

// Фильтры репетиторов
document.getElementById('tutorLangFilter').addEventListener('change', renderTutors);
document.getElementById('tutorQualFilter').addEventListener('change', renderTutors);
document.getElementById('tutorExpFilter').addEventListener('input', renderTutors);

// ==================== ОБЩИЕ ФУНКЦИИ ====================

function showAlert(message, type) {
    const container = document.getElementById('alertContainer');
    const alert = document.createElement('div');
    alert.className = `alert alert-${type} alert-dismissible fade show`;
    alert.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    container.appendChild(alert);
    
    setTimeout(() => {
        alert.remove();
    }, 5000);
}

// Заглушка для модалки (заполним в Шаге 4)
function openOrderModal(courseId) {
    console.log('Открыть модалку для курса:', courseId);
    showAlert('Форма заявки будет добавлена в Шаге 4', 'info');
}