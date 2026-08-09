document.addEventListener('DOMContentLoaded', function () {
  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- mobile menu ---------- */
  var menuBtn = document.getElementById('menu-btn');
  var mobileMenu = document.getElementById('mobile-menu');
  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener('click', function () {
      mobileMenu.classList.toggle('open');
    });
  }

  /* ---------- active nav link ---------- */
  var page = (document.body.getAttribute('data-page') || 'home');
  document.querySelectorAll('[data-nav]').forEach(function (link) {
    if (link.getAttribute('data-nav') === page) link.classList.add('active');
  });

  /* ---------- scroll progress bar ---------- */
  var progressBar = document.getElementById('progress-bar');
  function updateProgress() {
    if (!progressBar) return;
    var scrollTop = window.scrollY;
    var docHeight = document.documentElement.scrollHeight - window.innerHeight;
    var pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    progressBar.style.width = pct + '%';
  }
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  /* ---------- cursor glow (desktop, fine pointer only) ---------- */
  var glow = document.getElementById('cursor-glow');
  if (glow && window.matchMedia('(pointer:fine)').matches && !prefersReduced) {
    window.addEventListener('mousemove', function (e) {
      glow.style.opacity = '1';
      glow.style.left = e.clientX + 'px';
      glow.style.top = e.clientY + 'px';
    });
    document.addEventListener('mouseleave', function () {
      glow.style.opacity = '0';
    });
  }

  /* ---------- typing effect ---------- */
  var typedEl = document.getElementById('typed-line');
  if (typedEl) {
    var text = "print(\"Let's build something.\")";
    if (prefersReduced) {
      typedEl.textContent = text;
    } else {
      var i = 0;
      (function type() {
        if (i <= text.length) {
          typedEl.textContent = text.slice(0, i);
          i++;
          setTimeout(type, 45);
        }
      })();
    }
  }

  /* ---------- back to top smooth scroll ---------- */
  var backTop = document.querySelector('.back-top');
  if (backTop) {
    backTop.addEventListener('click', function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------- scroll reveal ---------- */
  var revealEls = document.querySelectorAll('.reveal, .reveal-stagger');
  if ('IntersectionObserver' in window && !prefersReduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('visible'); });
  }

  /* ---------- animated stat counters ---------- */
  var counters = document.querySelectorAll('[data-count]');
  if (counters.length) {
    var counted = false;
    var runCounters = function () {
      if (counted) return;
      counted = true;
      counters.forEach(function (el) {
        var target = parseInt(el.getAttribute('data-count'), 10) || 0;
        var suffix = el.getAttribute('data-suffix') || '';
        if (prefersReduced) { el.textContent = target + suffix; return; }
        var start = 0;
        var duration = 900;
        var startTime = null;
        function step(ts) {
          if (!startTime) startTime = ts;
          var progress = Math.min((ts - startTime) / duration, 1);
          var val = Math.floor(progress * (target - start) + start);
          el.textContent = val + suffix;
          if (progress < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
      });
    };
    if ('IntersectionObserver' in window) {
      var statObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) { runCounters(); statObserver.disconnect(); }
        });
      }, { threshold: 0.4 });
      if (counters[0]) statObserver.observe(counters[0]);
    } else {
      runCounters();
    }
  }

  /* ---------- animated skill bars ---------- */
  var skillFills = document.querySelectorAll('.skillbar-fill');
  if (skillFills.length && 'IntersectionObserver' in window) {
    var skillObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.style.width = entry.target.getAttribute('data-level') + '%';
          skillObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });
    skillFills.forEach(function (el) { skillObserver.observe(el); });
  } else {
    skillFills.forEach(function (el) { el.style.width = el.getAttribute('data-level') + '%'; });
  }

  /* ---------- project filter ---------- */
  var filterBtns = document.querySelectorAll('.filter-btn');
  var projectCards = document.querySelectorAll('.project-card');
  if (filterBtns.length) {
    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        filterBtns.forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        var filter = btn.getAttribute('data-filter');
        projectCards.forEach(function (card) {
          var cat = card.getAttribute('data-category');
          card.classList.toggle('hidden', filter !== 'all' && cat !== filter);
        });
      });
    });
  }

  /* ---------- testimonial carousel ---------- */
  var track = document.querySelector('.testi-slides');
  var dotsWrap = document.querySelector('.testi-dots');
  if (track) {
    var slides = track.children;
    var count = slides.length;
    var current = 0;
    var dots = [];
    if (dotsWrap) {
      for (var d = 0; d < count; d++) {
        var dot = document.createElement('button');
        dot.className = 'testi-dot' + (d === 0 ? ' active' : '');
        dot.setAttribute('aria-label', 'Show testimonial ' + (d + 1));
        (function (idx) {
          dot.addEventListener('click', function () { goTo(idx); });
        })(d);
        dotsWrap.appendChild(dot);
        dots.push(dot);
      }
    }
    function goTo(idx) {
      current = (idx + count) % count;
      track.style.transform = 'translateX(-' + (current * 100) + '%)';
      dots.forEach(function (dt, i) { dt.classList.toggle('active', i === current); });
    }
    var autoplay;
    function startAutoplay() {
      if (prefersReduced) return;
      autoplay = setInterval(function () { goTo(current + 1); }, 5000);
    }
    function stopAutoplay() { clearInterval(autoplay); }
    startAutoplay();
    var carouselWrap = document.querySelector('.testi-carousel');
    if (carouselWrap) {
      carouselWrap.addEventListener('mouseenter', stopAutoplay);
      carouselWrap.addEventListener('mouseleave', startAutoplay);
    }
  }

  /* ---------- ambient node network background ---------- */
  var canvas = document.getElementById('node-bg');
  if (canvas) {
    var ctx = canvas.getContext('2d');
    var w, h, nodes = [];
    var NODE_COUNT = 46;

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = Math.min(window.innerHeight, 900);
    }
    function init() {
      nodes = [];
      for (var n = 0; n < NODE_COUNT; n++) {
        nodes.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.15,
          vy: (Math.random() - 0.5) * 0.15
        });
      }
    }
    function step() {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < nodes.length; i++) {
        var p = nodes[i];
        if (!prefersReduced) {
          p.x += p.vx; p.y += p.vy;
          if (p.x < 0 || p.x > w) p.vx *= -1;
          if (p.y < 0 || p.y > h) p.vy *= -1;
        }
      }
      for (var a = 0; a < nodes.length; a++) {
        for (var b = a + 1; b < nodes.length; b++) {
          var n1 = nodes[a], n2 = nodes[b];
          var dx = n1.x - n2.x, dy = n1.y - n2.y;
          var dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 140) {
            ctx.strokeStyle = 'rgba(124,158,255,' + (0.12 * (1 - dist / 140)) + ')';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(n1.x, n1.y);
            ctx.lineTo(n2.x, n2.y);
            ctx.stroke();
          }
        }
      }
      for (var k = 0; k < nodes.length; k++) {
        ctx.fillStyle = 'rgba(124,158,255,0.5)';
        ctx.beginPath();
        ctx.arc(nodes[k].x, nodes[k].y, 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!prefersReduced) requestAnimationFrame(step);
    }
    resize(); init(); step();
    window.addEventListener('resize', function () { resize(); init(); });
  }

  /* ---------- contact form validation + mailto fallback ---------- */
  var form = document.getElementById('contact-form');
  if (form) {
    var status = document.getElementById('form-status');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = document.getElementById('name');
      var email = document.getElementById('email');
      var message = document.getElementById('message');
      var valid = true;

      [name, email, message].forEach(function (field) {
        var errorEl = document.getElementById(field.id + '-error');
        if (!field.value.trim()) {
          valid = false;
          if (errorEl) errorEl.textContent = 'This field is required.';
        } else if (errorEl) {
          errorEl.textContent = '';
        }
      });
      var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (email.value && !emailPattern.test(email.value)) {
        valid = false;
        var emailError = document.getElementById('email-error');
        if (emailError) emailError.textContent = 'Enter a valid email address.';
      }

      if (!valid) {
        if (status) status.textContent = 'Please fix the highlighted fields.';
        return;
      }

      var subject = encodeURIComponent('Portfolio contact from ' + name.value);
      var body = encodeURIComponent(message.value + '\n\n— ' + name.value + ' (' + email.value + ')');
      window.location.href = 'mailto:gujkardevanand22@gmail.com?subject=' + subject + '&body=' + body;
      if (status) status.textContent = 'Opening your email client…';
    });
  }
});
