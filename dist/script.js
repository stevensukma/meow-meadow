const cats = document.querySelector('#cats');
const catTemplate = document.querySelector('#cat-template');
const catCount = document.querySelector('#cat-count');
const chooseCats = document.querySelector('#choose-cats');
const picker = document.querySelector('#cat-picker');
const form = document.querySelector('#cat-form');
const countInput = document.querySelector('#desired-count');
const countError = document.querySelector('#count-error');
const closePicker = document.querySelector('#close-picker');
const meowAudio = document.querySelector('#meow-audio');
const meowWords = ['meow!', 'mrrp!', 'mew!', 'mraow!'];
let timer;
let currentCat;
let soundPermission = 'locked';

function renderCats(count) {
  const newCats = Array.from({ length: count }, () => catTemplate.content.cloneNode(true));
  cats.dataset.count = String(count);
  cats.dataset.size = count <= 2 ? 'few' : count <= 6 ? 'group' : 'crowd';
  cats.replaceChildren(...newCats);
  catCount.textContent = `${count} ${count === 1 ? 'cat' : 'cats'} in the meadow`;
}

function showSpeech(cat, words, greeting = false) {
  currentCat = cat;
  cat.querySelector('.speech').textContent = words;
  cat.classList.toggle('greeting', greeting);
  cat.classList.add('speaking');
}

function hideSpeech() {
  currentCat?.classList.remove('greeting', 'speaking');
  currentCat = undefined;
}

function prepareAudio() {
  if (soundPermission !== 'locked') return;

  soundPermission = 'checking';
  meowAudio.muted = true;
  meowAudio.play().then(() => {
    if (soundPermission === 'checking') {
      meowAudio.pause();
      soundPermission = 'ready';
    }
  }).catch(() => {
    if (soundPermission === 'checking') soundPermission = 'locked';
  }).finally(() => {
    meowAudio.muted = false;
  });
}

function stopMeows() {
  window.clearTimeout(timer);
  hideSpeech();
  if (soundPermission === 'ready') meowAudio.pause();
}

function scheduleMeow() {
  stopMeows();
  if (!document.hidden && !picker.open) {
    timer = window.setTimeout(playMeow, 3200 + Math.random() * 5400);
  }
}

function playMeow(userActivated = false) {
  if (document.hidden || picker.open) return;

  const cat = cats.children[Math.floor(Math.random() * cats.children.length)];
  const words = meowWords[Math.floor(Math.random() * meowWords.length)];
  hideSpeech();
  showSpeech(cat, words);

  if (!userActivated && soundPermission !== 'ready') {
    timer = window.setTimeout(scheduleMeow, 1250);
    return;
  }

  soundPermission = 'ready';
  meowAudio.muted = false;
  meowAudio.currentTime = 0;
  meowAudio.preservesPitch = false;
  meowAudio.playbackRate = 0.92 + Math.random() * 0.2;
  timer = window.setTimeout(scheduleMeow, 5000);
  meowAudio.play().catch(() => {
    if (currentCat !== cat) return;

    soundPermission = 'locked';
    window.clearTimeout(timer);
    timer = window.setTimeout(scheduleMeow, 1250);
  });
}

function loadCatStrip(kind) {
  const strip = new Image();
  strip.src = `assets/tabby-${kind}.webp`;
  strip.decode().then(() => cats.classList.add(`${kind}-ready`)).catch(() => {});
}

function clearError() {
  countInput.removeAttribute('aria-invalid');
  countError.hidden = true;
}

chooseCats.addEventListener('click', () => {
  stopMeows();
  prepareAudio();
  countInput.value = String(cats.children.length);
  clearError();
  picker.showModal();
  countInput.select();
});

closePicker.addEventListener('click', () => picker.close());
picker.addEventListener('close', () => {
  if (!currentCat) scheduleMeow();
});
countInput.addEventListener('input', clearError);
meowAudio.addEventListener('ended', () => {
  if (currentCat) scheduleMeow();
});

document.addEventListener('visibilitychange', scheduleMeow);

form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!countInput.validity.valid) {
    countInput.setAttribute('aria-invalid', 'true');
    countError.hidden = false;
    countInput.focus();
    return;
  }

  renderCats(countInput.valueAsNumber);
  picker.close();
  playMeow(true);
});

renderCats(1);
scheduleMeow();
showSpeech(cats.firstElementChild, 'mrrp?', true);
loadCatStrip('idle');
loadCatStrip('meow');
