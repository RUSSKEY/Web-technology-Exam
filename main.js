// Конфигурация API
const API_BASE_URL = 'https://web-basics-api-gagashaggy.msk1.amvera.tech/exam/api';
const API_KEY = 'f54d8b3d-2a8c-315e-a8f2-8dcabfa6436a';

// Массивы для хранения данных
let allCourses = [];
let allTutors = [];

// Переменные для пагинации курсов
let currentCoursePage = 1;
const coursesPerPage = 5;

// При загрузке страницы
document.addEventListener('DOMContentLoaded', function() {
    console.log('Страница загружена');
    loadCourses();   // Загружаем курсы
    // loadTutors();    — раскомментируем в Шаге 3
});

// Функция загрузки курсов с сервера
async function loadCourses() {
    try {
        // Делаем GET-запрос к API
        const response = await fetch(`${API_BASE_URL}/courses?api_key=${API_KEY}`);
        
        // Проверяем, успешен ли запрос
        if (!response.ok) {
            throw new Error('Ошибка при загрузке курсов');
        }
        
        // Получаем данные в формате JSON
        allCourses = await response.json();
        console.log('Курсы загружены:', allCourses);
        
        // Отображаем курсы на странице
        renderCourses();
        
    } catch (error) {
        console.error('Ошибка:', error);
        showAlert('Не удалось загрузить курсы. Попробуйте позже.', 'danger');
    }
}

// Функция отображения курсов в таблице
function renderCourses() {
    const tbody = document.getElementById('coursesTableBody');
    const searchValue = document.getElementById('courseSearch').value.toLowerCase();
    
    // Фильтруем курсы по поисковому запросу
    let filteredCourses = allCourses.filter(course => {
        return course.name.toLowerCase().includes(searchValue);
    });
    
    // Рассчитываем пагинацию
    const totalPages = Math.ceil(filteredCourses.length / coursesPerPage);
    const startIndex = (currentCoursePage - 1) * coursesPerPage;
    const endIndex = startIndex + coursesPerPage;
    const coursesToShow = filteredCourses.slice(startIndex, endIndex);
    
    // Очищаем таблицу
    tbody.innerHTML = '';
    
    // Если курсов нет
    if (coursesToShow.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center">Курсы не найдены</td></tr>';
        return;
    }
    
    // Заполняем таблицу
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
    
    // Рисуем пагинацию
    renderCoursesPagination(totalPages);
}

// Функция отрисовки кнопок пагинации
function renderCoursesPagination(totalPages) {
    const pagination = document.getElementById('coursesPagination');
    pagination.innerHTML = '';
    
    // Если страниц меньше 2, пагинация не нужна
    if (totalPages <= 1) {
        return;
    }
    
    // Кнопка "Предыдущая"
    const prevLi = document.createElement('li');
    prevLi.className = `page-item ${currentCoursePage === 1 ? 'disabled' : ''}`;
    prevLi.innerHTML = `<a class="page-link" href="#" onclick="changeCoursePage(${currentCoursePage - 1}); return false;">Предыдущая</a>`;
    pagination.appendChild(prevLi);
    
    // Кнопки с номерами страниц
    for (let i = 1; i <= totalPages; i++) {
        const li = document.createElement('li');
        li.className = `page-item ${i === currentCoursePage ? 'active' : ''}`;
        li.innerHTML = `<a class="page-link" href="#" onclick="changeCoursePage(${i}); return false;">${i}</a>`;
        pagination.appendChild(li);
    }
    
    // Кнопка "Следующая"
    const nextLi = document.createElement('li');
    nextLi.className = `page-item ${currentCoursePage === totalPages ? 'disabled' : ''}`;
    nextLi.innerHTML = `<a class="page-link" href="#" onclick="changeCoursePage(${currentCoursePage + 1}); return false;">Следующая</a>`;
    pagination.appendChild(nextLi);
}

// Функция смены страницы
function changeCoursePage(page) {
    currentCoursePage = page;
    renderCourses();
}

// Функция показа уведомлений
function showAlert(message, type) {
    const container = document.getElementById('alertContainer');
    const alert = document.createElement('div');
    alert.className = `alert alert-${type} alert-dismissible fade show`;
    alert.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    container.appendChild(alert);
    
    // Автоматически убираем через 5 секунд
    setTimeout(() => {
        alert.remove();
    }, 5000);
}

// Поиск курсов (вызывается при вводе в поле поиска)
document.getElementById('courseSearch').addEventListener('input', function() {
    currentCoursePage = 1; // Сбрасываем на первую страницу
    renderCourses();
});

// Заглушка для модального окна (заполним в Шаге 4)
function openOrderModal(courseId) {
    console.log('Открыть модалку для курса:', courseId);
    showAlert('Форма заявки будет добавлена в Шаге 4', 'info');
}