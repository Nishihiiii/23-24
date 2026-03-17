// Функция принимает URL количество попыток (retries) и базовую задержку (delay)
async function fetchWithRetry(url, retries = 3, delay = 800) {
  // Запускаем цикл от 1 до максимального количества попыток
  for (let i = 1; i <= retries; i++) {
    try {
      // Пишем в консоль номер текущей попытки
      console.log(`Попытка ${i}/${retries}`);
      // Пытаемся загрузить данные по адресу
      const res = await fetch(url);

      // Если сервер ответил но запрос не прошел
      if (!res.ok) {
        // Если это ошибка сервера (>= 500) и у нас еще остались попытки в запасе
        if (res.status >= 500 && i < retries) {
          // Предупреждаем о проблеме и вычисляем время ожидания растет с каждой попытко
          console.warn(`Сервер ${res.status}, ждём ${delay * i}мс`);
          // Создаем паузу перед следующей итерацией цикла
          await new Promise(r => setTimeout(r, delay * i));
          // Переходим к следующей попытке
          continue;
        }
        // Если ошибка критическая  или попытки кончились бросаем ошибку
        throw new Error(res.status);
      }

      // Если всё хорошо делаем JSON
      const data = await res.json();
      console.log('Успех на попытке', i);
      // Возвращаем данные и выходим из функции
      return data;
    } catch (err) {
      // Если мы дошли до последней попытки и всё равно ошибка сдаемся окончательно
      if (i === retries) {
        console.error('Все попытки провалились:', err.message);
        throw err; // Пробрасываем ошибку дальше чтобы её обработал .catch()
      }
      // Если попытки еще есть пишем предупреждение и ждем перед следующим кругом
      console.warn(`Попытка ${i} ошибка:`, err.message, '-> retry');
      await new Promise(r => setTimeout(r, delay * i));
    }
  }
}


fetchWithRetry('https://dummyjson.com/products?delay=1500&limit=3')
  // Если всё получилось выводим количество загруженного
  .then(d => console.log('Получено продуктов:', d.products.length))
  // Если после всех попыток ничего не вышло выводим финальную ошибку
  .catch(e => console.error('Финал:', e));
