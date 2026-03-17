// Переменная для хранения контроллера который умеет отменять активные сетевые запросы
let controller = null;

// Главная функция для поиска по строке запроса
async function searchProducts(query) {
  // Если уже идет какой-то поиск мы его прерываем чтобы не тратить ресурсы
  if (controller) controller.abort();
  // Создаем новый пульт управления для текущего запроса
  controller = new AbortController();

  try {
    console.log(`Поиск: "${query}"`);
    // Делаем реальный запрос к API передавая в него сигнал отмены
    const res = await fetch(`https://dummyjson.com/products/search?q=${encodeURIComponent(query)}&limit=5`, {
      signal: controller.signal
    });
    
    // Если сервер ответил ошибкой выкидываем исключение
    if (!res.ok) throw new Error(res.status);
    
    // Превращаем ответ сервера в понятный JS объект
    const data = await res.json();
    // Выводим в консоль только названия найденнного
    console.log(`Результат "${query}":`, data.products.map(p => p.title));
  } catch (err) {
    // Если запрос был отменен нами специально не считаем это ошибкой
    if (err.name !== 'AbortError') console.error(`Ошибка "${query}":`, err.message);
  }
}

// Фуекция не даетвызывать другую функцию слишком часто (пока пользователь еще печатает)
function debounce(fn, ms = 600) {
  let timer; // Для хранения таймера
  return (...args) => {
    // Если пользователь нажал клавишу снова сбрасываем старый таймер
    clearTimeout(timer);
    // И запускаем новый
    timer = setTimeout(() => fn(...args), ms);
  };
}

// Создаем версию функции поиска с задержкой в 700 миллисекунд
const debounced = debounce(searchProducts, 700);

debounced("phone"); //Пользователь начал печатать phone

// Через 200мс (пауза еще не прошла) он меняет запрос на smart
setTimeout(() => debounced("smart"), 200); 

// Через 400мс после начала он меняет запрос на laptop
// Предыдущие вызовы phone и smart отменяются таймером
setTimeout(() => debounced("laptop"), 400); 

//Через 1.2 секунды он печатает headphones
// К этому моменту laptop уже успеет уйти в сеть но headphones может его отменить через AbortController
setTimeout(() => debounced("headphones"), 1200);
