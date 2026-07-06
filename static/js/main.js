const header = document.getElementById("mainHeader");
const menuBtn = document.getElementById("menuBtn");
const mobileNav = document.getElementById("mobileNav");

/* ==========================
   로그인 상태 체크
========================== */

function checkLoginStatus() {
  const isLoggedIn = localStorage.getItem("jipchatgo_login") === "true";

  if (isLoggedIn) {
    document.body.classList.add("login-active");
  } else {
    document.body.classList.remove("login-active");
  }
}

checkLoginStatus();

/* ==========================
   스크롤 헤더 효과
========================== */

if (header) {
  window.addEventListener("scroll", () => {
    header.classList.toggle("scrolled", window.scrollY > 20);
  });
}

/* ==========================
   모바일 메뉴
========================== */

if (menuBtn && mobileNav) {
  menuBtn.addEventListener("click", () => {
    menuBtn.classList.toggle("active");
    mobileNav.classList.toggle("active");
  });
}

/* ==========================
   메뉴 클릭 시 모바일 메뉴 닫기
========================== */

document.querySelectorAll(".top-nav a").forEach(link => {
  link.addEventListener("click", () => {
    if (menuBtn && mobileNav) {
      menuBtn.classList.remove("active");
      mobileNav.classList.remove("active");
    }
  });
});

/* ==========================
   로그아웃
========================== */

document.querySelectorAll(".logout-btn").forEach(btn => {
  btn.addEventListener("click", (e) => {
    e.preventDefault();

    localStorage.removeItem("jipchatgo_login");
    document.body.classList.remove("login-active");

    alert("로그아웃 되었습니다.");
    location.href = "/index.html";
  });
});

/* ==========================
   빠른 태그 입력
========================== */

document.querySelectorAll(".quick-tags button").forEach(tag => {
  tag.addEventListener("click", () => {
    const searchInput = document.querySelector(".ai-search-box input");

    if (searchInput) {
      searchInput.value = tag.innerText;
    }
  });
});