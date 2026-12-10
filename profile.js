// Конфигурация API
const API_BASE_URL = 'https://web-basics-api-gagashaggy.msk1.amvera.tech/exam/api';
const API_KEY = 'f54d8b3d-2a8c-315e-a8f2-8dcabfa6436a';

// Массивы для хранения данных
let allOrders = [];
let allCourses = [];
let allTutors = [];

// Переменные для пагинации
let currentOrderPage = 1;
const ordersPerPage = 5;

// ID заявки для удаления
let deletingOrderId = null;

// При загрузке страницы
document.addEventListener('DOMContentLoaded', function() {
    console.log('Страница личного кабинета загружена');
    loadOrders();
    loadCoursesAndTutors();
    setupEditForm();
});

// Загрузка заявок
async function loadOrders() {
    try {
        const response = await fetch(`${API_BASE_URL}/orders?api_key=${API_KEY}`);
        if (!response.ok) {
            throw new Error('Ошибка при загрузке заявок');
        }
        allOrders = await response.json();
        console.log('Заявки загружены:', allOrders);
        renderOrders();
    } catch (error) {
        console.error('Ошибка:', error);
        showAlert('Не удалось загрузить заявки.', 'danger');
    }
}

// Загрузка курсов и репетиторов (для отображения названий)
async function loadCoursesAndTutors() {
    try {
        const [coursesResponse, tutorsResponse] = await Promise.all([
            fetch(`${API_BASE_URL}/courses?api_key=${API_KEY}`),
            fetch(`${API_BASE_URL}/tutors?api_key=${API_KEY}`)
        ]);
        
        if (coursesResponse.ok) {
            allCourses = await coursesResponse.json();
        }
        if (tutorsResponse.ok) {
            allTutors = await tutorsResponse.json();
        }
    } catch (error) {
        console.error('Ошибка при загрузке курсов/репетиторов:', error);
    }
}

// Отображение заявок в таблице
function renderOrders() {
    const tbody = document.getElementById('ordersTableBody');
    
    // Пагинация
    const totalPages = Math.ceil(allOrders.length / ordersPerPage);
    const startIndex = (currentOrderPage - 1) * ordersPerPage;
    const endIndex = startIndex + ordersPerPage;
    const ordersToShow = allOrders.slice(startIndex, endIndex);
    
    tbody.innerHTML = '';
    
    if (ordersToShow.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="text-center">У вас пока нет заявок</td></tr>';
        renderOrdersPagination(0);
        return;
    }
    
    ordersToShow.forEach((order, index) => {
        // Находим название курса или репетитора
        let orderName = 'Неизвестно';
        if (order.course_id) {
            const course = allCourses.find(c => c.id === order.course_id);
            orderName = course ? course.name : `Курс #${order.course_id}`;
        } else if (order.tutor_id) {
            const tutor = allTutors.find(t => t.id === order.tutor_id);
            orderName = tutor ? `Занятие с ${tutor.name}` : `Репетитор #${order.tutor_id}`;
        }
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${startIndex + index + 1}</td>
            <td>${orderName}</td>
            <td>${order.date_start} ${order.time_start}</td>
            <td>${order.price.toLocaleString('ru-RU')} руб.</td>
            <td>
                <button class="btn btn-info btn-sm me-1" onclick="viewOrder(${order.id})">
                    <i class="bi bi-eye"></i>
                </button>
                <button class="btn btn-warning btn-sm me-1" onclick="editOrder(${order.id})">
                    <i class="bi bi-pencil"></i>
                </button>
                <button class="btn btn-danger btn-sm" onclick="confirmDeleteOrder(${order.id})">
                    <i class="bi bi-trash"></i>
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
    
    renderOrdersPagination(totalPages);
}

function renderOrdersPagination(totalPages) {
    const pagination = document.getElementById('ordersPagination');
    pagination.innerHTML = '';
    
    if (totalPages <= 1) {
        return;
    }
    
    const prevLi = document.createElement('li');
    prevLi.className = `page-item ${currentOrderPage === 1 ? 'disabled' : ''}`;
    prevLi.innerHTML = `<a class="page-link" href="#" onclick="changeOrderPage(${currentOrderPage - 1}); return false;">Предыдущая</a>`;
    pagination.appendChild(prevLi);
    
    for (let i = 1; i <= totalPages; i++) {
        const li = document.createElement('li');
        li.className = `page-item ${i === currentOrderPage ? 'active' : ''}`;
        li.innerHTML = `<a class="page-link" href="#" onclick="changeOrderPage(${i}); return false;">${i}</a>`;
        pagination.appendChild(li);
    }
    
    const nextLi = document.createElement('li');
    nextLi.className = `page-item ${currentOrderPage === totalPages ? 'disabled' : ''}`;
    nextLi.innerHTML = `<a class="page-link" href="#" onclick="changeOrderPage(${currentOrderPage + 1}); return false;">Следующая</a>`;
    pagination.appendChild(nextLi);
}

function changeOrderPage(page) {
    currentOrderPage = page;
    renderOrders();
}

// Просмотр заявки
function viewOrder(orderId) {
    const order = allOrders.find(o => o.id === orderId);
    if (!order) {
        showAlert('Заявка не найдена', 'danger');
        return;
    }
    
    // Находим название курса или репетитора
    let orderName = 'Неизвестно';
    let description = '';
    if (order.course_id) {
        const course = allCourses.find(c => c.id === order.course_id);
        orderName = course ? course.name : `Курс #${order.course_id}`;
        description = course ? course.description : '';
    } else if (order.tutor_id) {
        const tutor = allTutors.find(t => t.id === order.tutor_id);
        orderName = tutor ? `Занятие с ${tutor.name}` : `Репетитор #${order.tutor_id}`;
        description = tutor ? `Уровень: ${tutor.language_level}, Языки: ${tutor.languages_offered.join(', ')}` : '';
    }
    
    // Формируем список применённых скидок/надбавок
    const options = [];
    if (order.early_registration) options.push('Ранняя регистрация (-10%)');
    if (order.group_enrollment) options.push('Групповая запись (-15%)');
    if (order.intensive_course) options.push('Интенсивный курс (+20%)');
    if (order.supplementary) options.push('Доп. материалы (+2000 руб/студент)');
    if (order.personalized) options.push('Индивидуальные занятия (+1500 руб/неделю)');
    if (order.excursions) options.push('Культурные экскурсии (+25%)');
    if (order.assessment) options.push('Оценка уровня (+300 руб)');
    if (order.interactive) options.push('Интерактивная платформа (+50%)');
    
    const content = `
        <h5>${orderName}</h5>
        <p><strong>Описание:</strong> ${description || 'Нет описания'}</p>
        <p><strong>Дата начала:</strong> ${order.date_start}</p>
        <p><strong>Время:</strong> ${order.time_start}</p>
        <p><strong>Продолжительность:</strong> ${order.duration} часов</p>
        <p><strong>Количество студентов:</strong> ${order.persons}</p>
        <p><strong>Общая стоимость:</strong> ${order.price.toLocaleString('ru-RU')} руб.</p>
        <hr>
        <h6>Применённые скидки и надбавки:</h6>
        <ul>
            ${options.length > 0 ? options.map(opt => `<li>${opt}</li>`).join('') : '<li>Нет дополнительных опций</li>'}
        </ul>
    `;
    
    document.getElementById('viewOrderContent').innerHTML = content;
    
    const modal = new bootstrap.Modal(document.getElementById('viewOrderModal'));
    modal.show();
}

// Редактирование заявки
function editOrder(orderId) {
    const order = allOrders.find(o => o.id === orderId);
    if (!order) {
        showAlert('Заявка не найдена', 'danger');
        return;
    }
    
    // Заполняем поля формы
    document.getElementById('editOrderId').value = order.id;
    document.getElementById('editDateStart').value = order.date_start;
    document.getElementById('editTimeStart').value = order.time_start;
    document.getElementById('editPersons').value = order.persons;
    document.getElementById('editEarlyReg').checked = order.early_registration;
    document.getElementById('editGroupEnroll').checked = order.group_enrollment;
    document.getElementById('editIntensive').checked = order.intensive_course;
    document.getElementById('editSupplementary').checked = order.supplementary;
    document.getElementById('editPersonalized').checked = order.personalized;
    document.getElementById('editExcursions').checked = order.excursions;
    document.getElementById('editAssessment').checked = order.assessment;
    document.getElementById('editInteractive').checked = order.interactive;
    
    // Рассчитываем стоимость
    calculateEditPrice(order);
    
    const modal = new bootstrap.Modal(document.getElementById('editOrderModal'));
    modal.show();
}

// Расчёт стоимости при редактировании
function calculateEditPrice(order) {
    // Находим курс для расчёта
    const course = order.course_id ? allCourses.find(c => c.id === order.course_id) : null;
    
    if (!course) {
        document.getElementById('editTotalPrice').textContent = order.price.toLocaleString('ru-RU');
        return;
    }
    
    const courseFeePerHour = course.course_fee_per_hour;
    const totalLength = course.total_length;
    const weekLength = course.week_length;
    const durationInHours = totalLength * weekLength;
    
    const dateStart = document.getElementById('editDateStart').value;
    const timeStart = document.getElementById('editTimeStart').value;
    
    let isWeekendOrHoliday = 1;
    if (dateStart) {
        const date = new Date(dateStart);
        const dayOfWeek = date.getDay();
        if (dayOfWeek === 0 || dayOfWeek === 6) {
            isWeekendOrHoliday = 1.5;
        }
    }
    
    let morningSurcharge = 0;
    let eveningSurcharge = 0;
    if (timeStart) {
        const hour = parseInt(timeStart.split(':')[0]);
        if (hour >= 9 && hour < 12) {
            morningSurcharge = 400;
        }
        if (hour >= 18 && hour < 20) {
            eveningSurcharge = 1000;
        }
    }
    
    const persons = parseInt(document.getElementById('editPersons').value) || 1;
    
    let basePrice = ((courseFeePerHour * durationInHours * isWeekendOrHoliday) + morningSurcharge + eveningSurcharge) * persons;
    
    const optIntensive = document.getElementById('editIntensive').checked;
    const optExcursions = document.getElementById('editExcursions').checked;
    const optInteractive = document.getElementById('editInteractive').checked;
    const optEarlyReg = document.getElementById('editEarlyReg').checked;
    const optGroupEnroll = document.getElementById('editGroupEnroll').checked;
    
    if (optIntensive) basePrice *= 1.2;
    if (optExcursions) basePrice *= 1.25;
    if (optInteractive) basePrice *= 1.5;
    if (optEarlyReg) basePrice *= 0.9;
    if (optGroupEnroll) basePrice *= 0.85;
    
    const optSupplementary = document.getElementById('editSupplementary').checked;
    const optPersonalized = document.getElementById('editPersonalized').checked;
    const optAssessment = document.getElementById('editAssessment').checked;
    
    if (optSupplementary) basePrice += 2000 * persons;
    if (optPersonalized) basePrice += 1500 * totalLength;
    if (optAssessment) basePrice += 300;
    
    basePrice = Math.round(basePrice);
    
    document.getElementById('editTotalPrice').textContent = basePrice.toLocaleString('ru-RU');
}

// Настройка формы редактирования
function setupEditForm() {
    // Пересчёт при изменении полей
    document.getElementById('editDateStart').addEventListener('change', function() {
        const order = allOrders.find(o => o.id === parseInt(document.getElementById('editOrderId').value));
        if (order) calculateEditPrice(order);
    });
    
    document.getElementById('editTimeStart').addEventListener('change', function() {
        const order = allOrders.find(o => o.id === parseInt(document.getElementById('editOrderId').value));
        if (order) calculateEditPrice(order);
    });
    
    document.getElementById('editPersons').addEventListener('input', function() {
        const order = allOrders.find(o => o.id === parseInt(document.getElementById('editOrderId').value));
        if (order) calculateEditPrice(order);
    });
    
    document.querySelectorAll('.edit-option').forEach(checkbox => {
        checkbox.addEventListener('change', function() {
            const order = allOrders.find(o => o.id === parseInt(document.getElementById('editOrderId').value));
            if (order) calculateEditPrice(order);
        });
    });
    
    // Кнопка сохранения
    document.getElementById('saveEditBtn').addEventListener('click', saveEditOrder);
}

// Сохранение изменений
async function saveEditOrder() {
    const orderId = document.getElementById('editOrderId').value;
    const dateStart = document.getElementById('editDateStart').value;
    const timeStart = document.getElementById('editTimeStart').value;
    const persons = parseInt(document.getElementById('editPersons').value);
    
    if (!dateStart) {
        showAlert('Выберите дату начала', 'warning');
        return;
    }
    
    if (!timeStart) {
        showAlert('Выберите время', 'warning');
        return;
    }
    
    if (!persons || persons < 1 || persons > 20) {
        showAlert('Количество студентов должно быть от 1 до 20', 'warning');
        return;
    }
    
    const price = parseInt(document.getElementById('editTotalPrice').textContent.replace(/\s/g, ''));
    
    const orderData = {
        date_start: dateStart,
        time_start: timeStart,
        persons: persons,
        price: price,
        early_registration: document.getElementById('editEarlyReg').checked,
        group_enrollment: document.getElementById('editGroupEnroll').checked,
        intensive_course: document.getElementById('editIntensive').checked,
        supplementary: document.getElementById('editSupplementary').checked,
        personalized: document.getElementById('editPersonalized').checked,
        excursions: document.getElementById('editExcursions').checked,
        assessment: document.getElementById('editAssessment').checked,
        interactive: document.getElementById('editInteractive').checked
    };
    
    try {
        const response = await fetch(`${API_BASE_URL}/orders/${orderId}?api_key=${API_KEY}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(orderData)
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Ошибка при сохранении');
        }
        
        const result = await response.json();
        console.log('Заявка обновлена:', result);
        
        showAlert('Заявка успешно обновлена!', 'success');
        
        // Обновляем данные в массиве
        const orderIndex = allOrders.findIndex(o => o.id === parseInt(orderId));
        if (orderIndex !== -1) {
            allOrders[orderIndex] = { ...allOrders[orderIndex], ...orderData };
        }
        
        renderOrders();
        
        const modal = bootstrap.Modal.getInstance(document.getElementById('editOrderModal'));
        modal.hide();
        
    } catch (error) {
        console.error('Ошибка:', error);
        showAlert(`Ошибка: ${error.message}`, 'danger');
    }
}

// Подтверждение удаления
function confirmDeleteOrder(orderId) {
    deletingOrderId = orderId;
    const modal = new bootstrap.Modal(document.getElementById('deleteConfirmModal'));
    modal.show();
}

// Удаление заявки
document.getElementById('confirmDeleteBtn').addEventListener('click', async function() {
    if (!deletingOrderId) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}/orders/${deletingOrderId}?api_key=${API_KEY}`, {
            method: 'DELETE'
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Ошибка при удалении');
        }
        
        const result = await response.json();
        console.log('Заявка удалена:', result);
        
        showAlert('Заявка успешно удалена!', 'success');
        
        // Удаляем из массива
        allOrders = allOrders.filter(o => o.id !== deletingOrderId);
        
        renderOrders();
        
        const modal = bootstrap.Modal.getInstance(document.getElementById('deleteConfirmModal'));
        modal.hide();
        
        deletingOrderId = null;
        
    } catch (error) {
        console.error('Ошибка:', error);
        showAlert(`Ошибка: ${error.message}`, 'danger');
    }
});

// Уведомления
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