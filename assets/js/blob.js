const wrapper = document.getElementById("blob-wrapper");

// Na telefonih ali pri vklopljenem "reduced motion" JS sploh ne teče
const isTouchDevice = window.matchMedia("(pointer: coarse)").matches;
const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;

if (wrapper && !isTouchDevice && !prefersReducedMotion) {
  const CONFIG = {
    count: 6,
    mouseRadius: 240, // Širše območje, da začne reagirati nežno in zgodaj
    repelStrength: 0.6, // Nežno odrivanje namesto sunka
    returnSpeed: 0.003, // Zelo počasno vračanje (kot gosta sluz)
    friction: 0.7, // Visok upor = brez poskakovanja, tekoč "ooze" efekt
  };

  let rect = wrapper.getBoundingClientRect();
  const mouse = { x: -9999, y: -9999 };

  // Posodobi rect samo ob resize ali scroll (ne na vsak mousemove)
  const updateRect = () => {
    rect = wrapper.getBoundingClientRect();
  };

  window.addEventListener("scroll", updateRect, { passive: true });
  window.addEventListener("mousemove", (e) => {
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });
  window.addEventListener("mouseleave", () => {
    mouse.x = -9999;
    mouse.y = -9999;
  });

  // Ustvari kroge na sredini desnega containerja
  const orbs = Array.from({ length: CONFIG.count }, () => {
    const el = document.createElement("div");
    el.className = "orb";

    const size = 160 + Math.random() * 140;
    el.style.width = `${size}px`;
    el.style.height = `${size}px`;
    wrapper.appendChild(el);

    const offsetX = (Math.random() - 0.5) * 200;
    const offsetY = (Math.random() - 0.5) * 200;

    const homeX = rect.width * 0.5 + offsetX;
    const homeY = rect.height * 0.5 + offsetY;

    return {
      el,
      size,
      offsetX,
      offsetY,
      homeX,
      homeY,
      x: homeX,
      y: homeY,
      vx: 0,
      vy: 0,
      angle: Math.random() * Math.PI * 2,
      speed: 0.003 + Math.random() * 0.003,
      driftRadius: 25 + Math.random() * 20,
    };
  });

  window.addEventListener("resize", () => {
    updateRect();
    const centerX = rect.width * 0.5;
    const centerY = rect.height * 0.5;
    orbs.forEach((orb) => {
      orb.homeX = centerX + orb.offsetX;
      orb.homeY = centerY + orb.offsetY;
    });
  });

  let animationFrameId = null;
  let isVisible = false;

  function animate() {
    if (!isVisible) return;

    orbs.forEach((orb) => {
      orb.angle += orb.speed;
      const targetX = orb.homeX + Math.cos(orb.angle) * orb.driftRadius;
      const targetY = orb.homeY + Math.sin(orb.angle) * orb.driftRadius;

      orb.vx += (targetX - orb.x) * CONFIG.returnSpeed;
      orb.vy += (targetY - orb.y) * CONFIG.returnSpeed;

      const dx = orb.x - mouse.x;
      const dy = orb.y - mouse.y;
      const dist = Math.hypot(dx, dy);

      if (dist < CONFIG.mouseRadius && dist > 0) {
        const linearForce = (CONFIG.mouseRadius - dist) / CONFIG.mouseRadius;
        const smoothForce = linearForce * linearForce;

        orb.vx += (dx / dist) * smoothForce * CONFIG.repelStrength;
        orb.vy += (dy / dist) * smoothForce * CONFIG.repelStrength;
      }

      orb.vx *= CONFIG.friction;
      orb.vy *= CONFIG.friction;
      orb.x += orb.vx;
      orb.y += orb.vy;

      orb.el.style.transform = `translate3d(${orb.x - orb.size / 2}px, ${orb.y - orb.size / 2}px, 0)`;
    });

    animationFrameId = requestAnimationFrame(animate);
  }

  // Pavziraj animacijo, ko uporabnik skrola mimo hero sekcije
  const observer = new IntersectionObserver((entries) => {
    isVisible = entries[0].isIntersecting;
    if (isVisible && !animationFrameId) {
      updateRect();
      animate();
    } else if (!isVisible && animationFrameId) {
      cancelAnimationFrame(animationFrameId);
      animationFrameId = null;
    }
  });

  observer.observe(wrapper);
}
