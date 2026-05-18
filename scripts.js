const logoCont = document.querySelector('.logoCont');
const svPicker = document.getElementById('svPicker');
const svCursor = document.getElementById('svCursor');
const hueRange = document.getElementById('hueRange');
const huePicker = document.querySelector('.hue-picker');
const hueThumb = document.getElementById('hueThumb');
const hexValue = document.getElementById('hexValue');

let hue = 145;
let saturation = 0.75;
let value = 0.63;
let pointerActive = false;

const clamp = (num, min, max) => Math.min(Math.max(num, min), max);

const hsvToRgb = (h, s, v) => {
  const c = v * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v - c;
  let r1 = 0;
  let g1 = 0;
  let b1 = 0;

  if (h >= 0 && h < 60) {
    [r1, g1, b1] = [c, x, 0];
  } else if (h >= 60 && h < 120) {
    [r1, g1, b1] = [x, c, 0];
  } else if (h >= 120 && h < 180) {
    [r1, g1, b1] = [0, c, x];
  } else if (h >= 180 && h < 240) {
    [r1, g1, b1] = [0, x, c];
  } else if (h >= 240 && h < 300) {
    [r1, g1, b1] = [x, 0, c];
  } else {
    [r1, g1, b1] = [c, 0, x];
  }

  return {
    r: Math.round((r1 + m) * 255),
    g: Math.round((g1 + m) * 255),
    b: Math.round((b1 + m) * 255),
  };
};

const rgbToHex = ({ r, g, b }) => {
  const toHex = (value) => value.toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
};

const updateUI = () => {
  const rgb = hsvToRgb(hue, saturation, value);
  const hex = rgbToHex(rgb);
  const bgColor = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;

  if (logoCont) logoCont.style.backgroundColor = bgColor;
  if (hexValue) hexValue.textContent = hex;

  if (svPicker) svPicker.style.setProperty('--hue', `${hue}`);

  if (hueThumb) {
    const hueY = (hue / 360) * 100;
    hueThumb.style.top = `calc(${hueY}% - 1rem)`;
  }

  if (hueRange) hueRange.value = hue;

  if (svCursor && svPicker) {
    const rect = svPicker.getBoundingClientRect();
    const x = saturation * rect.width;
    const y = (1 - value) * rect.height;
    svCursor.style.left = `${x}px`;
    svCursor.style.top = `${y}px`;
  }
};

const setSaturationValue = (event) => {
  if (!svPicker) return;
  const rect = svPicker.getBoundingClientRect();
  saturation = clamp((event.clientX - rect.left) / rect.width, 0, 1);
  value = clamp(1 - (event.clientY - rect.top) / rect.height, 0, 1);
  updateUI();
};

const setHue = (event) => {
  if (!huePicker) return;
  const rect = huePicker.getBoundingClientRect();
  hue = Math.round(clamp((event.clientY - rect.top) / rect.height, 0, 1) * 360);
  updateUI();
};

if (hueRange) {
  hueRange.addEventListener('input', (event) => {
    hue = Number(event.target.value);
    updateUI();
  });
}

if (huePicker) {
  huePicker.addEventListener('pointerdown', (event) => {
    pointerActive = true;
    huePicker.setPointerCapture(event.pointerId);
    setHue(event);
  });

  huePicker.addEventListener('pointermove', (event) => {
    if (!pointerActive) return;
    setHue(event);
  });

  huePicker.addEventListener('pointerup', () => {
    pointerActive = false;
  });
}

if (svPicker) {
  svPicker.addEventListener('pointerdown', (event) => {
    pointerActive = true;
    svPicker.setPointerCapture(event.pointerId);
    setSaturationValue(event);
  });

  svPicker.addEventListener('pointermove', (event) => {
    if (!pointerActive) return;
    setSaturationValue(event);
  });

  svPicker.addEventListener('pointerup', () => {
    pointerActive = false;
  });
}

window.addEventListener('pointerup', () => {
  pointerActive = false;
});

updateUI();
