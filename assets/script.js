import "./blob.js";
lottie.loadAnimation({
  container: document.getElementById("heroImage"),
  renderer: "svg",
  loop: true,
  autoplay: true,
  path: "/assets/blob.json",
});
const element = document.querySelector(".heroLeft");

document.addEventListener("mousemove", (e) => {
  const x = (e.clientX / window.innerWidth - 0.5) * 10;
  const y = (e.clientY / window.innerHeight - 0.5) * 10;

  element.style.transform = `translate(${x}px, ${y}px)`;
});
