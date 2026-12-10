const cats = document.querySelector('#cats');
const catTemplate = document.querySelector('#cat-template');
const catCount = document.querySelector('#cat-count');
const addCatButton = document.querySelector('#add-cat');
const meowAudio = document.querySelector('#meow-audio');
const meowWords = ['meow!', 'mrrp!', 'mew!', 'mraow!'];
const spriteBucket = 'https://eqaabqbsulfeutygerrt.supabase.co/storage/v1/object/public/cat-sprites';

let timer;
let currentCat;
let soundUnlocked = false;

function positionCats() {
  const { clientWidth: width, clientHeight: height, children } = cats;
  const count = children.length;
  if (!width || !height || !count) return;

  const rows = Math.min(count, Math.max(1, Math.round(Math.sqrt(count * height / width))));
  const columns = Math.ceil(count / rows);
  const rowHeight = height / rows;
  const size = count === 1
    ? Math.min(width * 0.78, height * 0.83, 370)
    : Math.min(width / columns * 0.78, rowHeight * 0.78, 270);

  cats.style.setProperty('--cat-size', `${size}px`);

  let index = 0;
  for (let row = 0; row < rows; row++) {
    const rowCount = Math.floor(count / rows) + (row < count % rows ? 1 : 0);
    const columnWidth = width / rowCount;
    for (let column = 0; column < rowCount; column++) {
      const cat = children[index];
      const xOffset = count === 1 ? 0 : Math.sin(index * 2.4 + 1) * columnWidth * 0.09;
      const yOffset = count === 1 ? 0 : Math.sin(index * 4.1 + 1) * rowHeight * 0.1;
      const x = (column + 0.5) * columnWidth + xOffset;
      const y = (row + 0.5) * rowHeight + yOffset;
      const speechOffset = Math.max(56, Math.min(x, width - 56)) - x;
      const speechTop = Math.min(size * 0.06, height - y + size / 2 - 44);
      cat.style.setProperty('--speech-offset', `${speechOffset}px`);
      cat.style.setProperty('--speech-top', `${speechTop}px`);
      cat.style.setProperty('--cat-x', `${x}px`);
      cat.style.setProperty('--cat-y', `${y}px`);
      index++;
    }
  }
}

function appendCat() {
  const cat = catTemplate.content.firstElementChild.cloneNode(true);
  cats.append(cat);
  positionCats();

  const count = cats.children.length;
  catCount.textContent = `${count} ${count === 1 ? 'cat' : 'cats'} in the meadow`;
  return cat;
}

function clearMeow() {
  window.clearTimeout(timer);
  currentCat?.classList.remove('speaking');
  currentCat = undefined;
}

function scheduleMeow() {
  clearMeow();
  if (document.hidden || !soundUnlocked) return;

  timer = window.setTimeout(() => {
    const cat = cats.children[Math.floor(Math.random() * cats.children.length)];
    playMeow(cat);
  }, 350 + Math.random() * 850);
}

function playMeow(cat) {
  clearMeow();
  meowAudio.pause();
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
    if (currentCat !== cat) return;
    timer = window.setTimeout(scheduleMeow, 700);
  });
}

function loadCatStrip(kind) {
  const strip = new Image();
  strip.src = `${spriteBucket}/tabby-${kind}.webp`;
  strip.decode().then(() => {
    cats.style.setProperty(`--${kind}-strip`, `url("${strip.src}")`);
    cats.classList.add(`${kind}-ready`);
  }).catch(() => {});
}

addCatButton.addEventListener('click', () => playMeow(appendCat()));

document.addEventListener('visibilitychange', () => {
  if (document.hidden) meowAudio.pause();
  scheduleMeow();
});
meowAudio.addEventListener('ended', () => {
  if (meowAudio.ended) scheduleMeow();
});
new ResizeObserver(positionCats).observe(cats);

appendCat();
loadCatStrip('idle');
loadCatStrip('meow');
