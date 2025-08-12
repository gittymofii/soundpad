function saveAll() {
  let nameInput = document.getElementById("inputName").value;
  let fileInput = document.getElementById("input-file");

  let file = fileInput.files[0];
  createButton(nameInput, file); // Создаём на странице
  saveButton(nameInput, file); // Сохраняем в IndexedDB

  // Очищаем поля
  document.getElementById("inputName").value = "";
  fileInput.value = "";
}
document.getElementById("add").addEventListener("click", () => {
  document.getElementById("inputName").value = "";
  const log1 = document.getElementById("btn-create");
  const log2 = document.getElementById("btn-create1");
  log1.style.opacity = 1;
  log2.style.opacity = 0;
  log2.style.pointerEvents = "none";
  log1.style.pointerEvents = "auto";
});
document.addEventListener("DOMContentLoaded", () => {
  const log1 = document.getElementById("btn-create");
  const log2 = document.getElementById("btn-create1");
  log1.style.opacity = 0;
  log2.style.opacity = 0;
  log2.style.pointerEvents = "none";
  log1.style.pointerEvents = "none";
  const color = JSON.parse(localStorage.getItem("inputValuecolor"));
  const textCol = JSON.parse(localStorage.getItem("textcolor"));
  document.documentElement.style.setProperty("--bg-col", color);
  document.documentElement.style.setProperty("--text-color", textCol);
  input.value = color;
});

const input = document.getElementById("color");
document.getElementById("icon").addEventListener("click", () => {
  document.getElementById("sigma").classList.toggle("opacity");
});
input.addEventListener("input", () => {
  document.documentElement.style.setProperty("--bg-col", input.value);
  const color = input.value;
  // Получение RGB из HEX
  const r = parseInt(color.substr(1, 2), 16);
  const g = parseInt(color.substr(3, 2), 16);
  const b = parseInt(color.substr(5, 2), 16);
  const brightness = (r * 299 + g * 587 + b * 114) / 1000;

  // Смена текста в зависимости от яркости
  if (brightness > 200) {
    // Светлый фон — делаем тёмный текст
    document.documentElement.style.setProperty(
      "--text-color",
      "rgb(13, 13, 13)"
    );
  } else {
    // Тёмный фон — делаем светлый текст
    document.documentElement.style.setProperty(
      "--text-color",
      "rgb(246, 246, 246)"
    );
  }
});
input.addEventListener("input", () => {
  const textCol = getComputedStyle(document.documentElement)
    .getPropertyValue("--text-color")
    .trim();
  const inputValue = input.value;
  localStorage.setItem("inputValuecolor", JSON.stringify(inputValue));
  localStorage.setItem("textcolor", JSON.stringify(textCol));
});

// document.getElementById("add").addEventListener("click", () => {
//   const container = document.getElementById("container");
//   container.insertAdjacentHTML("beforeend", `<button>BUY</button>`);
// });

document.getElementById("arrow").addEventListener("click", () => {
  const log1 = document.getElementById("btn-create");
  const log2 = document.getElementById("btn-create1");
  const input = document.getElementById("inputName").value;
  if (input != "") {
    log2.style.pointerEvents = "auto";
    log1.style.pointerEvents = "none";
    log1.style.opacity = 0;
    log2.style.opacity = 1;
  }
});
document.getElementById("input-file").addEventListener("input", (e) => {
  let value = e.target.value.split("\\").pop(); // берём только имя файла без пути
  if (value.length > 10) {
    value = value.substring(0, 10) + "...";
  }
  document.getElementById("label").textContent = value;
  const text = document.getElementById("label");
  let color = text.style.backgroundColor;
  if (color == "rgb(246, 246, 246)") {
    text.style.color == "rgb(13, 13, 13)";
  } else {
    text.style.color == "rgb(246, 246, 246)";
  }
});
const btnSave = document.getElementById("save");
let db;
const request = indexedDB.open("soundPadDB", 1);

request.onupgradeneeded = (event) => {
  db = event.target.result;
  db.createObjectStore("sounds", { keyPath: "id", autoIncrement: true });
};

request.onsuccess = (event) => {
  db = event.target.result;
  loadButtons(); // Загружаем кнопки при старте
};

request.onerror = (event) => {
  console.error("IndexedDB error:", event.target.error);
};

// === ФУНКЦИЯ СОХРАНЕНИЯ КНОПКИ ===
function saveButton(name, file) {
  const transaction = db.transaction(["sounds"], "readwrite");
  const store = transaction.objectStore("sounds");
  store.add({ name: name, file: file });
}

// === ФУНКЦИЯ ЗАГРУЗКИ КНОПОК ===
function loadButtons() {
  const transaction = db.transaction(["sounds"], "readonly");
  const store = transaction.objectStore("sounds");
  const request = store.getAll();

  request.onsuccess = () => {
    request.result.forEach((item) => {
      createButton(item.name, item.file);
    });
  };
}

// === СОЗДАНИЕ КНОПКИ ===
// Массив для хранения всех воспроизводимых аудио
let playingAudios = [];

// === СОЗДАНИЕ КНОПКИ ===
function createButton(name, fileBlob) {
  const container = document.getElementById("container");
  const btn = document.createElement("button");
  btn.textContent = name;

  const soundURL = URL.createObjectURL(fileBlob);
  btn.addEventListener("click", () => {
    let audio = new Audio(soundURL);
    playingAudios.push(audio); // сохраняем в массив
    audio.play();

    // Когда звук закончился — убираем из массива
    audio.addEventListener("ended", () => {
      playingAudios = playingAudios.filter((a) => a !== audio);
    });
  });

  container.appendChild(btn);
}

// === КНОПКА ПАУЗА ===
document.getElementById("pause").addEventListener("click", () => {
  playingAudios.forEach((audio) => {
    audio.pause();
    audio.currentTime = 0; // Сброс в начало
  });
  playingAudios = []; // Очищаем список
});

// === ОБРАБОТЧИК КНОПКИ SAVE ===
document.getElementById("save").addEventListener("click", () => {
  let nameInput = document.getElementById("inputName").value;
  let fileInput = document.getElementById("input-file");

  if (!nameInput || fileInput.files.length === 0) {
    alert("Введите имя и выберите звук");
    return;
  }
  document.getElementById("label").textContent = "";
  const log1 = document.getElementById("btn-create");
  const log2 = document.getElementById("btn-create1");
  log1.style.opacity = 0;
  log2.style.opacity = 0;
  log2.style.pointerEvents = "none";
  log1.style.pointerEvents = "none";
  saveAll();
});

// btnSave.addEventListener("click", () => {
//   const log1 = document.getElementById("btn-create");
//   const log2 = document.getElementById("btn-create1");
//   log1.style.opacity = 0;
//   log2.style.opacity = 0;
//   log2.style.pointerEvents = "none";
//   log1.style.pointerEvents = "none";

//   let nameInput = document.getElementById("inputName").value;
//   let fileInput = document.getElementById("input-file");

//   if (fileInput.files.length === 0) {
//     alert("Выберите файл!");
//     return;
//   }

//   // Получаем файл и создаём временный URL
//   let file = fileInput.files[0];
//   let soundURL = URL.createObjectURL(file);

//   // Создаём кнопку с data-атрибутом
//   const container = document.getElementById("container");
//   const btn = document.createElement("button");
//   btn.textContent = nameInput;
//   btn.dataset.sound = soundURL;

//   // При клике воспроизводим звук
//   btn.addEventListener("click", () => {
//     let audio = new Audio(btn.dataset.sound);
//     audio.play();
//   });

//   container.appendChild(btn);

//   // Очищаем поле и имя
//   document.getElementById("inputName").value = "";
//   fileInput.value = "";
//   document.getElementById("label").textContent = "";
// });
// function saveAll(){
//   const container =
// }
document.getElementById("header").addEventListener("click", () => {
  const text = "Вы уверены что хотите удалить все кнопки?";
  if (confirm(text) == true)
    document.getElementById("container").innerHTML = "";
  // Очищаем IndexedDB
  const transaction = db.transaction(["sounds"], "readwrite");
  const store = transaction.objectStore("sounds");
  const clearRequest = store.clear();

  clearRequest.onsuccess = () => {
    console.log("Все кнопки удалены из базы");
  };
  clearRequest.onerror = (event) => {
    console.error("Ошибка при очистке базы", event.target.error);
  };
});
