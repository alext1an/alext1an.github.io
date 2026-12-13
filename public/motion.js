const hero = document.querySelector('#top');
const motionButton = hero.querySelector('.motion');
const preference = matchMedia('(prefers-reduced-motion: reduce)');
const clock = document.querySelector('#toronto-time');
const localTime = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'America/Toronto', hour: '2-digit', minute: '2-digit'
});

function updateClock() {
  clock.textContent = localTime.format(new Date()) + ' local time';
  setTimeout(updateClock, 60000 - Date.now() % 60000);
}
updateClock();

function animate(element, frames, duration, delay = 0) {
  element.animate(frames, {
    duration, delay, fill: 'backwards', easing: 'cubic-bezier(.22,.7,.3,1)'
  });
}

function draw(path, duration, delay) {
  const length = path.getTotalLength();
  animate(path, [
    { strokeDasharray: length, strokeDashoffset: length },
    { strokeDasharray: length, strokeDashoffset: 0 }
  ], duration, delay);
}

function pulse(node, delay) {
  animate(node, [
    { transform: 'scale(1)' },
    { transform: 'scale(1.75)' },
    { transform: 'scale(1)' }
  ], 540, delay);
}

function reveal(element, delay = 0) {
  animate(element, [
    { opacity: 0, transform: 'translateY(16px)' },
    { opacity: 1, transform: 'translateY(0)' }
  ], 610, delay);
}

const logo = document.querySelector('.brand svg');
function lightLogo() {
  if (hero.hasAttribute('data-paused')) return;
  logo.querySelectorAll('circle').forEach(dot => {
    const x = dot.cx.baseVal.value - 50;
    const y = dot.cy.baseVal.value - 50;
    const distance = Math.hypot(x,y);
    animate(dot, [{ opacity: 0, transform: 'scale(.1)' }, { opacity: 1, transform: 'none' }],
      480, distance * 7);
  });
}
logo.parentNode.addEventListener('click', lightLogo);
document.querySelector('footer a[href="#top"]').addEventListener('click', () => {
  if (hero.getBoundingClientRect().top === 0) lightLogo();
  else document.addEventListener('scrollend', lightLogo, { once: true });
});

// Orthographic projection, centered just west of Toronto.
const globe = document.querySelector('.globe');
const map = globe.getContext('2d');
const radians = Math.PI / 180;
const tilt = 26 * radians;
const points = landRows.flatMap(([latitude,...longitudes]) =>
  longitudes.map(longitude => [longitude * radians, Math.sin(latitude*radians), Math.cos(latitude*radians)]));
function paintGlobe(progress) {
  const rotation = (98 - 72 * (1-progress) ** 3) * radians;
  map.setTransform(3,0,0,3,450,450);
  map.clearRect(-150,-150,300,300);
  map.strokeStyle = '#b9b9b2';
  map.lineWidth = 1.1;
  map.beginPath();
  map.arc(0,0,144,0,2*Math.PI);
  map.stroke();
  for (const [lon,sinLat,cosLat] of points) {
    const horizontal = cosLat * Math.cos(lon + rotation);
    const depth = sinLat * Math.sin(tilt) + horizontal * Math.cos(tilt);
    if (depth <= 0) continue;
    const x = 144 * cosLat * Math.sin(lon + rotation);
    const y = 144 * (horizontal * Math.sin(tilt) - sinLat * Math.cos(tilt));
    map.fillStyle = 'rgba(16,16,16,' + (.2 + depth * .76) + ')';
    map.beginPath();
    map.arc(x,y,.65 + depth * 1.08,0,Math.PI*2);
    map.fill();
  }
}
paintGlobe(1);
let rotationFrame;
function turnGlobe() {
  const start = performance.now();
  function render(now) {
    const progress = Math.min(1, Math.max(0,(now-start)/3200));
    paintGlobe(progress);
    if (progress < 1) rotationFrame = requestAnimationFrame(render);
  }
  render(start);
}

const diagrams = {
  routing(svg) {
    draw(svg.querySelector('path'), 360, 0);
    svg.querySelectorAll('.faint').forEach((curve, i) => draw(curve, 800, 170 + i * 32));
    const selected = svg.querySelector('.ink');
    const departure = 640;
    const travel = 850;
    draw(selected, travel, departure);
    const particle = svg.querySelector('.particle');
    particle.style.offsetPath = 'path("' + selected.getAttribute('d') + '")';
    particle.animate([
      { offsetDistance: '0%', opacity: 1 },
      { offsetDistance: '100%', opacity: 1 }
    ], { duration: travel, delay: departure, easing: 'cubic-bezier(.22,.7,.3,1)' });
    animate(svg.querySelector('.destination'), [
      { opacity: 0, transform: 'scale(.5)' },
      { opacity: 1, transform: 'scale(1.45)', offset: .45 },
      { opacity: 1, transform: 'scale(1)' }
    ], 420, departure + travel);
    svg.classList.add('started');
  },

  trace(svg) {
    svg.querySelectorAll('.ink').forEach((span, i) => {
      const delay = [0, 180, 420, 710, 1500][i];
      draw(span, [2000, 1300, 370, 370, 420][i], delay);
      pulse(span.nextElementSibling, delay);
      const end = span.nextElementSibling.nextElementSibling;
      animate(end, [{fill: '#ddd'}, {fill: '#141414'}], 380, delay + 260);
    });
    pulse(svg.querySelector('.approval'), 1030);
  },

  hand(svg) {
    svg.querySelectorAll('.wave').forEach((wave, i) => {
      animate(wave, [
        { opacity: .15 }, { opacity: 1, stroke: '#151515', strokeWidth: 2.5 }, { opacity: 1 }
      ], 570, i * 75);
    });
    svg.querySelectorAll('.ink:not(.wave)').forEach((bone, i) => draw(bone, 840, 420 + i * 80));
    svg.querySelectorAll('circle').forEach(joint => {
      const delay = 480 + (244 - joint.cy.baseVal.value) * 3;
      animate(joint, [{ transform: 'scale(0)' }, { transform: 'scale(1)' }], 420, delay);
    });
  },

  probe(svg) {
    svg.querySelectorAll('.layer').forEach((layer, i) => {
      animate(layer, [
        { transform: 'scaleY(.3)', opacity: .08 },
        { transform: 'scaleY(1)', opacity: .76 },
        { transform: 'scaleY(1)', opacity: layer.getAttribute('opacity') }
      ], 560, i * 24);
    });
    svg.querySelectorAll('.faint, .ink:not(.output)').forEach((path, i) => draw(path, 620, 780 + i * 28));
    pulse(svg.querySelector('circle'), 1360);
    draw(svg.querySelector('.output'), 450, 1570);
  }
};

const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting || entry.intersectionRatio < .12) continue;
    const element = entry.target;
    observer.unobserve(element);
    if (hero.hasAttribute('data-paused')) {
      if (element.dataset.diagram === 'routing') element.classList.add('started');
      continue;
    }
    if (element.dataset.diagram) {
      if (element.closest('details').open) diagrams[element.dataset.diagram](element);
    } else {
      reveal(element);
      if (element.matches('.job')) reveal(element.querySelector('.result'), 140);
      if (element.matches('.location')) {
        turnGlobe();
        draw(element.querySelector('.leader'), 750, 2050);
        animate(element.querySelector('.pin').parentNode, [{ opacity: 0 }, { opacity: 1 }], 520, 2000);
      }
    }
  }
}, { threshold: .12 });

function setMotion(paused) {
  hero.toggleAttribute('data-paused', paused);
  hero.toggleAttribute('data-playing', !paused);
  document.documentElement.classList.toggle('motion-enabled', !paused);
  motionButton.setAttribute('aria-label', paused ? 'Play animations' : 'Pause animations');
  if (paused) {
    cancelAnimationFrame(rotationFrame);
    paintGlobe(1);
    document.querySelectorAll('main, footer, .intro, .brand').forEach(section => {
      section.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
    });
  }
}

setMotion(preference.matches);
preference.addEventListener('change', event => setMotion(event.matches));
motionButton.addEventListener('click', () => setMotion(!hero.hasAttribute('data-paused')));

if (!preference.matches) {
  lightLogo();
  reveal(document.querySelector('h1'));
  reveal(document.querySelector('.availability'), 130);
}
document.querySelectorAll('h2, details, .job, .location, .biography, footer > div').forEach(element => {
  observer.observe(element);
});
document.querySelectorAll('[data-diagram]').forEach(svg => {
  const panel = svg.closest('details');
  panel.addEventListener('toggle', () => {
    if (panel.open) {
      observer.observe(svg);
    } else {
      observer.unobserve(svg);
      svg.classList.remove('started');
      svg.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
    }
  });
});
