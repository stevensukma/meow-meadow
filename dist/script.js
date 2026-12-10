const cats = document.querySelector('#cats');
const catScroll = document.querySelector('#cat-scroll');
const catTemplate = document.querySelector('#cat-template');
const catCount = document.querySelector('#cat-count');
const addCatButton = document.querySelector('#add-cat');
const meowAudio = document.querySelector('#meow-audio');
const meowWords = ['meow!', 'mrrp!', 'mew!', 'mraow!'];
let timer;
let currentCat;
let soundUnlocked = false;

function appendCat() {
  const cat = catTemplate.content.firstElementChild.cloneNode(true);
  cats.append(cat);

  const count = cats.children.length;
  cats.dataset.count = String(count);
  cats.dataset.size = count <= 2 ? 'few' : count <= 6 ? 'group' : 'crowd';
  catCount.textContent = `${count} ${count === 1 ? 'cat' : 'cats'} in the meadow`;
  return cat;
}

function stopMeow() {
  window.clearTimeout(timer);
  currentCat?.classList.remove('speaking');
  currentCat = undefined;
  meowAudio.pause();
}

function scheduleMeow() {
  stopMeow();
  if (document.hidden || !soundUnlocked) return;

  timer = window.setTimeout(() => {
    const cat = cats.children[Math.floor(Math.random() * cats.children.length)];
    playMeow(cat);
  }, 3200 + Math.random() * 5400);
}

function playMeow(cat) {
  stopMeow();
  if (document.hidden) return;

  currentCat = cat;
  cat.querySelector('.speech').textContent = meowWords[Math.floor(Math.random() * meowWords.length)];
  cat.classList.add('speaking');

  meowAudio.currentTime = 0;
  meowAudio.preservesPitch = false;
  meowAudio.playbackRate = 0.92 + Math.random() * 0.2;
  meowAudio.play().then(() => {
    soundUnlocked = true;
  }).catch(() => {
    if (currentCat === cat) timer = window.setTimeout(scheduleMeow, 1250);
  });
}

function loadCatStrip(kind) {
  const strip = new Image();
  strip.src = `assets/tabby-${kind}.webp`;
  strip.decode().then(() => cats.classList.add(`${kind}-ready`)).catch(() => {});
}

addCatButton.addEventListener('click', () => {
  const cat = appendCat();
  playMeow(cat);
  catScroll.scrollTop = catScroll.scrollHeight;
});

document.addEventListener('visibilitychange', scheduleMeow);
meowAudio.addEventListener('ended', scheduleMeow);

appendCat();
loadCatStrip('idle');
loadCatStrip('meow');
