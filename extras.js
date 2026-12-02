(function (global) {
  'use strict';

  var StoryApp = (global.StoryApp = global.StoryApp || {});
  var Progress = StoryApp.Progress;
  var STORAGE_KEY = 'storyapp_extras_v1';
  var EMOJIS = ['❤️', '😮', '👏', '💡'];

  function loadState() {
    try {
      var raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return {};
      var parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (e) {
      return {};
    }
  }

  function saveState(data) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {}
  }

  function ensureBucket(data, key) {
    if (!data[key] || typeof data[key] !== 'object') {
      data[key] = {};
    }
    return data[key];
  }

  /* ==================== THEME ==================== */
  function getTheme() {
    var data = loadState();
    return data.theme === 'night' ? 'night' : 'day';
  }

  function applyTheme(theme) {
    var mode = theme === 'night' ? 'night' : 'day';
    document.documentElement.setAttribute('data-theme', mode);
    var icon = document.getElementById('theme-btn-icon');
    if (icon) icon.textContent = mode === 'night' ? '☀️' : '🌙';
    var data = loadState();
    data.theme = mode;
    saveState(data);
    return mode;
  }

  function toggleTheme() {
    return applyTheme(getTheme() === 'night' ? 'day' : 'night');
  }

  /* ==================== VISITED STORIES ==================== */
  function markStoryVisited(storyId) {
    var data = loadState();
    var visited = ensureBucket(data, 'visitedStories');
    visited[storyId] = Date.now();
    saveState(data);
  }

  /* ==================== BOOKMARKS ==================== */
  function getBookmarks(storyId) {
    var data = loadState();
    var all = ensureBucket(data, 'bookmarks');
    return Array.isArray(all[storyId]) ? all[storyId].slice() : [];
  }

  function isBookmarked(storyId, pageIndex) {
    return getBookmarks(storyId).indexOf(pageIndex) !== -1;
  }

  function toggleBookmark(storyId, pageIndex) {
    var data = loadState();
    var all = ensureBucket(data, 'bookmarks');
    var list = Array.isArray(all[storyId]) ? all[storyId].slice() : [];
    var idx = list.indexOf(pageIndex);
    var added = false;
    if (idx === -1) {
      list.push(pageIndex);
      list.sort(function (a, b) { return a - b; });
      added = true;
    } else {
      list.splice(idx, 1);
    }
    all[storyId] = list;
    saveState(data);
    return { added: added, bookmarks: list };
  }

  /* ==================== NOTES ==================== */
  function getNote(storyId, pageIndex) {
    var data = loadState();
    var all = ensureBucket(data, 'notes');
    var storyNotes = all[storyId] || {};
    return storyNotes[String(pageIndex)] || '';
  }

  function saveNote(storyId, pageIndex, text) {
    var data = loadState();
    var all = ensureBucket(data, 'notes');
    if (!all[storyId] || typeof all[storyId] !== 'object') all[storyId] = {};
    var trimmed = String(text || '').trim();
    if (trimmed) {
      all[storyId][String(pageIndex)] = trimmed;
    } else {
      delete all[storyId][String(pageIndex)];
    }
    saveState(data);
  }

  /* ==================== EMOJI REACTIONS ==================== */
  function getReactions(storyId, pageIndex) {
    var data = loadState();
    var all = ensureBucket(data, 'reactions');
    var storyRx = all[storyId] || {};
    return storyRx[String(pageIndex)] || {};
  }

  function toggleReaction(storyId, pageIndex, emoji) {
    var data = loadState();
    var all = ensureBucket(data, 'reactions');
    if (!all[storyId] || typeof all[storyId] !== 'object') all[storyId] = {};
    var key = String(pageIndex);
    if (!all[storyId][key] || typeof all[storyId][key] !== 'object') all[storyId][key] = {};
    var current = Boolean(all[storyId][key][emoji]);
    all[storyId][key][emoji] = !current;
    saveState(data);
    return all[storyId][key];
  }

  /* ==================== ACHIEVEMENTS ==================== */
  function getAchievements(stories) {
    var data = loadState();
    var visitedCount = Object.keys(data.visitedStories || {}).length;
    var globalStars = Progress.getGlobalStarCount(stories || []);

    var passedMcq = 0;
    var passedSeq = 0;
    var defaultDone = false;
    var customCount = 0;

    (stories || []).forEach(function (s) {
      if (s.isCustom) customCount += 1;
      var prog = Progress.getStoryProgress(s.id);
      var cps = s.checkpoints || [];
      cps.forEach(function (cp) {
        var rec = prog.completedCheckpoints[cp.id];
        if (rec && rec.passed) {
          if (cp.type === 'mcq') passedMcq += 1;
          if (cp.type === 'sequence') passedSeq += 1;
        }
      });
      if (s.isDefault && Progress.getStoryStats(s).isAllDone) {
        defaultDone = true;
      }
    });

    return [
      {
        id: 'first-step',
        icon: '📖',
        title: 'Độc Giả Khởi Hành',
        desc: 'Mở đọc bộ truyện đầu tiên trong thư viện.',
        unlocked: visitedCount >= 1,
        progressText: visitedCount >= 1 ? 'Đã mở khóa' : 'Chưa mở đọc truyện nào'
      },
      {
        id: 'sharp-mind',
        icon: '💡',
        title: 'Thám Tử Nhạy Bén',
        desc: 'Trả lời đúng ít nhất 1 thử thách trắc nghiệm ABCD.',
        unlocked: passedMcq >= 1,
        progressText: 'Đã vượt qua ' + passedMcq + ' câu ABCD'
      },
      {
        id: 'master-order',
        icon: '🧩',
        title: 'Bậc Thầy Xếp Hình',
        desc: 'Hoàn thành ít nhất 1 thử thách sắp xếp hình ảnh theo trình tự.',
        unlocked: passedSeq >= 1,
        progressText: 'Đã vượt qua ' + passedSeq + ' câu xếp hình'
      },
      {
        id: 'safety-knight',
        icon: '🛡️',
        title: 'Hiệp Sĩ Bảo Vệ Bản Thân',
        desc: 'Hoàn thành 100% thử thách của truyện "Hành Trình Lớn Khôn".',
        unlocked: defaultDone,
        progressText: defaultDone ? 'Hoàn thành xuất sắc!' : 'Đang chinh phục'
      },
      {
        id: 'young-author',
        icon: '✍️',
        title: 'Tác Giả Nhí Tài Năng',
        desc: 'Tự tay đăng ít nhất 1 bộ truyện mới lên thư viện.',
        unlocked: customCount >= 1,
        progressText: 'Đã đăng ' + customCount + ' truyện'
      },
      {
        id: 'star-collector',
        icon: '🌟',
        title: 'Nhà Sưu Tầm 15 Sao',
        desc: 'Thu thập tổng cộng từ 15 ngôi sao thử thách trở lên.',
        unlocked: globalStars >= 15,
        progressText: globalStars + '/15 sao'
      }
    ];
  }

  /* ==================== CONFETTI ==================== */
  function launchConfetti() {
    if (global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    var layer = document.getElementById('confetti-layer');
    if (!layer) return;

    var colors = ['#0EA5E9', '#10B981', '#FBBF24', '#F43F5E', '#8B5CF6', '#FF7A59'];
    for (var i = 0; i < 42; i += 1) {
      var piece = document.createElement('span');
      piece.className = 'confetti-piece';
      piece.style.left = Math.round(Math.random() * 100) + '%';
      piece.style.background = colors[i % colors.length];
      piece.style.animationDelay = (Math.random() * 0.45).toFixed(2) + 's';
      piece.style.animationDuration = (1.8 + Math.random() * 1.1).toFixed(2) + 's';
      layer.appendChild(piece);
    }

    setTimeout(function () {
      layer.innerHTML = '';
    }, 3200);
  }

  /* ==================== CERTIFICATE PNG GENERATOR ==================== */
  function downloadCertificate(opts) {
    var info = opts || {};
    var studentName = (info.studentName || '').trim() || 'Học sinh THCS xuất sắc';
    var storyTitle = info.storyTitle || 'Hành Trình Lớn Khôn & Bảo Vệ Bản Thân';
    var badgeTitle = info.badgeTitle || 'Hiệp Sĩ Bảo Vệ Bản Thân';
    var stars = info.stars != null ? info.stars : 0;
    var maxStars = info.maxStars != null ? info.maxStars : 0;

    var canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 850;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Nền pastel ấm áp
    var grad = ctx.createLinearGradient(0, 0, 1200, 850);
    grad.addColorStop(0, '#E0F2FE');
    grad.addColorStop(0.5, '#FFFDF7');
    grad.addColorStop(1, '#FEF3C7');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1200, 850);

    // Khung viền kép
    ctx.strokeStyle = '#0EA5E9';
    ctx.lineWidth = 10;
    ctx.strokeRect(32, 32, 1136, 786);

    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 4;
    ctx.strokeRect(50, 50, 1100, 750);

    // Huy hiệu đầu trang
    ctx.textAlign = 'center';
    ctx.fillStyle = '#0284C7';
    ctx.font = '700 28px Quicksand, sans-serif';
    ctx.fillText('VƯỜN TRUYỆN TƯƠNG TÁC THCS • CHỨNG NHẬN HỌC TẬP', 600, 130);

    ctx.fillStyle = '#E11D48';
    ctx.font = '700 54px Quicksand, sans-serif';
    ctx.fillText('GIẤY CHỨNG NHẬN HOÀN THÀNH', 600, 212);

    ctx.fillStyle = '#475569';
    ctx.font = '500 26px "Be Vietnam Pro", sans-serif';
    ctx.fillText('Trân trọng trao tặng bạn:', 600, 286);

    // Tên học sinh
    ctx.fillStyle = '#0F172A';
    ctx.font = '700 52px Quicksand, sans-serif';
    ctx.fillText(studentName, 600, 362);

    ctx.strokeStyle = '#FBBF24';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(310, 384);
    ctx.lineTo(890, 384);
    ctx.stroke();

    ctx.fillStyle = '#334155';
    ctx.font = '500 25px "Be Vietnam Pro", sans-serif';
    ctx.fillText('Đã xuất sắc hoàn thành bộ truyện tương tác:', 600, 444);

    ctx.fillStyle = '#0284C7';
    ctx.font = '700 34px Quicksand, sans-serif';
    ctx.fillText('“' + storyTitle + '”', 600, 498);

    // Khung huy hiệu & sao
    ctx.fillStyle = '#ECFDF5';
    ctx.strokeStyle = '#10B981';
    ctx.lineWidth = 3;
    ctx.fillRect(260, 540, 680, 118);
    ctx.strokeRect(260, 540, 680, 118);

    ctx.fillStyle = '#059669';
    ctx.font = '700 30px Quicksand, sans-serif';
    ctx.fillText('🏅 Danh hiệu: ' + badgeTitle, 600, 592);

    ctx.fillStyle = '#B45309';
    ctx.font = '700 26px "Be Vietnam Pro", sans-serif';
    ctx.fillText('⭐ Thành tích: ' + stars + (maxStars ? (' / ' + maxStars) : '') + ' ngôi sao thử thách', 600, 636);

    var now = new Date();
    var dateStr = 'Ngày ' + now.getDate() + ' tháng ' + (now.getMonth() + 1) + ' năm ' + now.getFullYear();
    ctx.fillStyle = '#64748B';
    ctx.font = '500 22px "Be Vietnam Pro", sans-serif';
    ctx.fillText(dateStr + '  •  Ghi nhớ Tổng đài Bảo vệ Trẻ em 111', 600, 745);

    var link = document.createElement('a');
    link.download = 'giay-chung-nhan-truyen-tuong-tac.png';
    link.href = canvas.toDataURL('image/png');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  function resetAllActivity() {
    var currentTheme = getTheme();
    saveState({ theme: currentTheme });
  }

  StoryApp.Extras = {
    EMOJIS: EMOJIS,
    getTheme: getTheme,
    applyTheme: applyTheme,
    toggleTheme: toggleTheme,
    markStoryVisited: markStoryVisited,
    getBookmarks: getBookmarks,
    isBookmarked: isBookmarked,
    toggleBookmark: toggleBookmark,
    getNote: getNote,
    saveNote: saveNote,
    getReactions: getReactions,
    toggleReaction: toggleReaction,
    getAchievements: getAchievements,
    launchConfetti: launchConfetti,
    downloadCertificate: downloadCertificate,
    resetAllActivity: resetAllActivity
  };
})(window);
