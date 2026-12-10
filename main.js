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

// Текущий выбранный курс для заявки
let currentOrderCourse = null;

// Режим модального окна: 'create' или 'edit'
let orderMode = 'create';
let editingOrderId = null;

// При загрузке страницы
document.addEventListener('DOMContentLoaded', function() {
    console.log('Страница загружена');
    loadCourses();
    loadTutors();
    setupOrderForm();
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
    
    let filteredCourses = allCourses.filter(course => {
        const matchesName = course.name.toLowerCase().includes(searchValue);
        const matchesLevel = levelFilter === '' || course.level === levelFilter;
        return matchesName && matchesLevel;
    });
    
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
        fillTutorFilters();
        renderTutors();
    } catch (error) {
        console.error('Ошибка:', error);
        showAlert('Не удалось загрузить репетиторов.', 'danger');
    }
}

function fillTutorFilters() {
    const langFilter = document.getElementById('tutorLangFilter');
    const qualFilter = document.getElementById('tutorQualFilter');
    
    const allLanguages = new Set();
    allTutors.forEach(tutor => {
        tutor.languages_offered.forEach(lang => allLanguages.add(lang));
    });
    
    allLanguages.forEach(lang => {
        const option = document.createElement('option');
        option.value = lang;
        option.textContent = lang;
        langFilter.appendChild(option);
    });
    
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

function selectTutor(tutorId) {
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

document.getElementById('tutorLangFilter').addEventListener('change', renderTutors);
document.getElementById('tutorQualFilter').addEventListener('change', renderTutors);
document.getElementById('tutorExpFilter').addEventListener('input', renderTutors);

// ==================== МОДАЛЬНОЕ ОКНО ЗАЯВКИ ====================

// Настройка обработчиков формы заявки
function setupOrderForm() {
    // При изменении даты — обновляем список времени
    document.getElementById('orderStartDate').addEventListener('change', function() {
        updateTimeOptions();
        calculatePrice();
    });
    
    // При изменении количества студентов
    document.getElementById('orderPersons').addEventListener('input', function() {
        // Автоматически отмечаем групповую запись если 5+
        const persons = parseInt(this.value) || 1;
        document.getElementById('optGroupEnroll').checked = persons >= 5;
        calculatePrice();
    });
    
    // При изменении любого чекбокса — пересчитываем стоимость
    document.querySelectorAll('.calc-option').forEach(checkbox => {
        checkbox.addEventListener('change', calculatePrice);
    });
    
    // Кнопка отправки
    document.getElementById('submitOrderBtn').addEventListener('click', submitOrder);
}

// Открытие модального окна
function openOrderModal(courseId) {
    // Находим курс
    currentOrderCourse = allCourses.find(c => c.id === courseId);
    if (!currentOrderCourse) {
        showAlert('Курс не найден', 'danger');
        return;
    }
    
    // Сбрасываем режим на создание
    orderMode = 'create';
    editingOrderId = null;
    document.getElementById('orderModalTitle').textContent = 'Оформление заявки';
    document.getElementById('submitOrderBtn').textContent = 'Отправить';
    
    // Заполняем поля
    document.getElementById('orderCourseId').value = currentOrderCourse.id;
    document.getElementById('orderTutorId').value = selectedTutorId || '';
    document.getElementById('orderCourseName').value = currentOrderCourse.name;
    document.getElementById('orderTeacher').value = currentOrderCourse.teacher;
    document.getElementById('orderDuration').value = 
        `${currentOrderCourse.total_length} нед. (${currentOrderCourse.total_length * currentOrderCourse.week_length} часов всего)`;
    
    // Заполняем даты начала
    const startSelect = document.getElementById('orderStartDate');
    startSelect.innerHTML = '<option value="">-- Выберите дату --</option>';
    currentOrderCourse.start_dates.forEach(dateStr => {
        const date = new Date(dateStr);
        const datePart = date.toISOString().split('T')[0];
        const timePart = date.toTimeString().split(' ')[0].substring(0, 5);
        const option = document.createElement('option');
        option.value = dateStr;
        option.textContent = `${datePart} ${timePart}`;
        startSelect.appendChild(option);
    });
    
    // Сбрасываем время
    document.getElementById('orderStartTime').innerHTML = '<option value="">-- Сначала выберите дату --</option>';
    document.getElementById('orderStartTime').disabled = true;
    document.getElementById('orderEndTime').textContent = '';
    
    // Сбрасываем количество студентов
    document.getElementById('orderPersons').value = 1;
    
    // Сбрасываем чекбоксы
    document.querySelectorAll('.calc-option').forEach(cb => cb.checked = false);
    
    // Автоматически отмечаем интенсивный курс если 5+ часов в неделю
    if (currentOrderCourse.week_length >= 5) {
        document.getElementById('optIntensive').checked = true;
    }
    
    // Открываем модалку
    const modal = new bootstrap.Modal(document.getElementById('orderModal'));
    modal.show();
    
    // Считаем начальную стоимость
    calculatePrice();
}

// Обновление списка времени при выборе даты
function updateTimeOptions() {
    const startDateValue = document.getElementById('orderStartDate').value;
    const timeSelect = document.getElementById('orderStartTime');
    
    if (!startDateValue) {
        timeSelect.innerHTML = '<option value="">-- Сначала выберите дату --</option>';
        timeSelect.disabled = true;
        document.getElementById('orderEndTime').textContent = '';
        return;
    }
    
    const startDate = new Date(startDateValue);
    const startTime = startDate.getHours();
    const durationHours = currentOrderCourse.week_length; // часов в неделю = часов за занятие
    
    // Время окончания
    const endDate = new Date(startDate);
    endDate.setHours(startDate.getHours() + durationHours);
    
    const startTimeStr = startDate.toTimeString().substring(0, 5);
    const endTimeStr = endDate.toTimeString().substring(0, 5);
    
    timeSelect.innerHTML = `<option value="${startTimeStr}">${startTimeStr} - ${endTimeStr}</option>`;
    timeSelect.disabled = false;
    document.getElementById('orderEndTime').textContent = 
        `Продолжительность занятия: ${durationHours} ч. Окончание: ${endTimeStr}`;
    
    calculatePrice();
}

// Расчёт стоимости
function calculatePrice() {
    if (!currentOrderCourse) {
        document.getElementById('orderTotalPrice').textContent = '0';
        return;
    }
    
    const courseFeePerHour = currentOrderCourse.course_fee_per_hour;
    const totalLength = currentOrderCourse.total_length; // недель
    const weekLength = currentOrderCourse.week_length; // часов в неделю
    const durationInHours = totalLength * weekLength; // всего часов
    
    const startDateValue = document.getElementById('orderStartDate').value;
    const timeStartValue = document.getElementById('orderStartTime').value;
    
    // Если дата или время не выбраны — считаем базовую стоимость
    let isWeekendOrHoliday = 1;
    if (startDateValue) {
        const date = new Date(startDateValue);
        const dayOfWeek = date.getDay(); // 0=вс, 6=сб
        if (dayOfWeek === 0 || dayOfWeek === 6) {
            isWeekendOrHoliday = 1.5;
        }
    }
    
    let morningSurcharge = 0;
    let eveningSurcharge = 0;
    if (timeStartValue) {
        const hour = parseInt(timeStartValue.split(':')[0]);
        if (hour >= 9 && hour < 12) {
            morningSurcharge = 400;
        }
        if (hour >= 18 && hour < 20) {
            eveningSurcharge = 1000;
        }
    }
    
    const persons = parseInt(document.getElementById('orderPersons').value) || 1;
    
    // Базовая формула: ((courseFeePerHour × durationInHours × isWeekendOrHoliday) + morningSurcharge + eveningSurcharge) × studentsNumber
    let basePrice = ((courseFeePerHour * durationInHours * isWeekendOrHoliday) + morningSurcharge + eveningSurcharge) * persons;
    
    // Процентные надбавки/скидки
    const optIntensive = document.getElementById('optIntensive').checked;
    const optExcursions = document.getElementById('optExcursions').checked;
    const optInteractive = document.getElementById('optInteractive').checked;
    const optEarlyReg = document.getElementById('optEarlyReg').checked;
    const optGroupEnroll = document.getElementById('optGroupEnroll').checked;
    
    // Интенсивный курс +20%
    if (optIntensive) {
        basePrice *= 1.2;
    }
    
    // Экскурсии +25%
    if (optExcursions) {
        basePrice *= 1.25;
    }
    
    // Интерактивная платформа +50%
    if (optInteractive) {
        basePrice *= 1.5;
    }
    
    // Ранняя регистрация -10%
    if (optEarlyReg) {
        basePrice *= 0.9;
    }
    
    // Групповая запись -15%
    if (optGroupEnroll) {
        basePrice *= 0.85;
    }
    
    // Фиксированные надбавки
    const optSupplementary = document.getElementById('optSupplementary').checked;
    const optPersonalized = document.getElementById('optPersonalized').checked;
    const optAssessment = document.getElementById('optAssessment').checked;
    
    // Доп. материалы +2000 руб за студента
    if (optSupplementary) {
        basePrice += 2000 * persons;
    }
    
    // Индивидуальные занятия +1500 руб за каждую неделю курса
    if (optPersonalized) {
        basePrice += 1500 * totalLength;
    }
    
    // Оценка уровня +300 руб
    if (optAssessment) {
        basePrice += 300;
    }
    
    // Округляем до целого
    basePrice = Math.round(basePrice);
    
    document.getElementById('orderTotalPrice').textContent = basePrice.toLocaleString('ru-RU');
}

// Отправка заявки
async function submitOrder() {
    // Проверяем обязательные поля
    const courseId = document.getElementById('orderCourseId').value;
    const tutorId = document.getElementById('orderTutorId').value;
    const dateStart = document.getElementById('orderStartDate').value;
    const timeStart = document.getElementById('orderStartTime').value;
    const persons = parseInt(document.getElementById('orderPersons').value);
    
    if (!courseId && !tutorId) {
        showAlert('Выберите курс или репетитора', 'warning');
        return;
    }
    
    if (!dateStart) {
        showAlert('Выберите дату начала курса', 'warning');
        return;
    }
    
    if (!timeStart) {
        showAlert('Выберите время занятия', 'warning');
        return;
    }
    
    if (!persons || persons < 1 || persons > 20) {
        showAlert('Количество студентов должно быть от 1 до 20', 'warning');
        return;
    }
    
    // Формируем данные для отправки
    // Формируем данные для отправки
const price = parseInt(document.getElementById('orderTotalPrice').textContent.replace(/\s/g, ''));
const duration = currentOrderCourse.total_length * currentOrderCourse.week_length;

const orderData = {
    date_start: dateStart.split('T')[0],
    time_start: timeStart,
    duration: duration,
    persons: persons,
    price: price,
    early_registration: document.getElementById('optEarlyReg').checked,
    group_enrollment: document.getElementById('optGroupEnroll').checked,
    intensive_course: document.getElementById('optIntensive').checked,
    supplementary: document.getElementById('optSupplementary').checked,
    personalized: document.getElementById('optPersonalized').checked,
    excursions: document.getElementById('optExcursions').checked,
    assessment: document.getElementById('optAssessment').checked,
    interactive: document.getElementById('optInteractive').checked
};

// Передаём только одно из двух полей: course_id или tutor_id
if (courseId) {
    orderData.course_id = parseInt(courseId);
} else if (tutorId) {
    orderData.tutor_id = parseInt(tutorId);
}
    
    try {
        let response;
        if (orderMode === 'create') {
            // POST-запрос для создания
            response = await fetch(`${API_BASE_URL}/orders?api_key=${API_KEY}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(orderData)
            });
        } else {
            // PUT-запрос для редактирования
            response = await fetch(`${API_BASE_URL}/orders/${editingOrderId}?api_key=${API_KEY}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(orderData)
            });
        }
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Ошибка при сохранении заявки');
        }
        
        const result = await response.json();
        console.log('Заявка сохранена:', result);
        
        showAlert('Заявка успешно оформлена!', 'success');
        
        // Закрываем модалку
        const modal = bootstrap.Modal.getInstance(document.getElementById('orderModal'));
        modal.hide();
        
    } catch (error) {
        console.error('Ошибка:', error);
        showAlert(`Ошибка: ${error.message}`, 'danger');
    }
}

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

// ==================== ЯНДЕКС.КАРТЫ ====================

document.addEventListener('DOMContentLoaded', function() {
    ymaps.ready(initMap);
});

function initMap() {
    const myMap = new ymaps.Map('mapContainer', {
        center: [55.751244, 37.618423],
        zoom: 11,
        controls: ['zoomControl', 'searchControl', 'typeSelector', 'fullscreenControl']
    });
    
    const branches = [
        {
            name: 'Филиал на Арбате',
            address: 'г. Москва, ул. Арбат, 10',
            phone: '+7 (495) 123-45-67',
            coords: [55.7520, 37.5880]
        },
        {
            name: 'Филиал на Тверской',
            address: 'г. Москва, ул. Тверская, 15',
            phone: '+7 (495) 234-56-78',
            coords: [55.7650, 37.6050]
        },
        {
            name: 'Филиал на Ленинском',
            address: 'г. Москва, Ленинский проспект, 25',
            phone: '+7 (495) 345-67-89',
            coords: [55.7100, 37.5900]
        }
    ];
    
    branches.forEach(branch => {
        const placemark = new ymaps.Placemark(branch.coords, {
            balloonContentHeader: branch.name,
            balloonContentBody: `<strong>Адрес:</strong> ${branch.address}<br><strong>Телефон:</strong> ${branch.phone}`,
            hintContent: branch.name
        }, {
            preset: 'islands#blueEducationIcon'
        });
        
        myMap.geoObjects.add(placemark);
    });
}