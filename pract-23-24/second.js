// Создаем функцию для запроса которая принимает url и время ожидания
async function fetchWithTimeout(url, timeoutMs = 4000) {
  // Создаем контроллер который умеет отменять запрос
  const ctrl = new AbortController();
  // Если время выйдет контроллер подаст сигнал отменф
  const id = setTimeout(() => ctrl.abort(), timeoutMs);

  try {
    // Пишем в консоль куда стучимся и сколько готовы ждать
    console.log(`Запрос: ${url} (таймаут ${timeoutMs}мс)`);
    // Делаем сам запрос передавая в него сигнал от контроллера
    const res = await fetch(url, { signal: ctrl.signal });
    // Если дошлоо до этой строки значит ответ пришел вовремя
    clearTimeout(id);

    // Если сервер ответил но с ошибкой выкидываем исключение
    if (!res.ok) throw new Error(res.status);

    // Читаем данные из ответа те превращаем JSON в объект
    const data = await res.json();
    // Выводим в консоль название первого товара или весь объект если это не список товаров
    console.log('Успех:', data.products?.[0]?.title || data);
  } catch (err) {
    // В любом случае выключаем секундомер если он еще тикал
    clearTimeout(id);
    // Если ошибка случилась из-за того что сработал abort 
    if (err.name === 'AbortError') {
      console.error(`Таймаут ${timeoutMs}мс`);
    } else {
      // Если случилась любая другая ошибка нет интернета, ошибка сервера и т.д.
      console.error('Ошибка:', err.message);
    }
  }
}

// Запрос к списку с искусственной задержкой 2 - 5 сек
// Успеет выполниться, так как 2000 < 5000.
fetchWithTimeout('https://dummyjson.com/products?delay=2000&limit=2', 5000);

// Обычный запрос к главной странице до 3 сек
fetchWithTimeout('https://dummyjson.com', 3000);