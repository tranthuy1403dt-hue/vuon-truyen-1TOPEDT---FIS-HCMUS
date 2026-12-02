(function (global) {
  'use strict';

  var StoryApp = (global.StoryApp = global.StoryApp || {});
  var Helpers = StoryApp.Helpers;
  var Stickers = StoryApp.Stickers;
  var Progress = StoryApp.Progress;

  function renderStoryCard(story) {
    var esc = Helpers.escapeHtml;
    var cat = Helpers.getCategoryInfo(story.category);
    var stats = Progress.getStoryStats(story);
    var pageLabel = story.totalContentPages + ' trang + bìa';

    var customActionsHtml = story.isCustom
      ? '<button type="button" class="btn btn-secondary btn-sm" data-edit-story="' + esc(story.id) + '" title="Chỉnh sửa truyện &amp; câu hỏi">✏️ Sửa</button>' +
        '<button type="button" class="btn btn-secondary btn-sm" data-delete-story="' + esc(story.id) + '" title="Xóa truyện tự đăng">🗑️</button>'
      : '';

    var arenaBtnHtml = (story.checkpoints && story.checkpoints.length)
      ? '<button type="button" class="btn btn-sun btn-sm" data-arena-story="' + esc(story.id) + '" title="Thi đấu trả lời nhanh thử thách của truyện này">🎮 Thi đấu</button>'
      : '';

    var statusPill = stats.isAllDone
      ? '<span class="badge badge--mint">🏆 Đã hoàn thành</span>'
      : (story.isDefault ? '<span class="badge badge--sun">⭐ Truyện mẫu nổi bật</span>' : '<span class="badge badge--coral">✨ Truyện tự đăng</span>');

    return (
      '<article class="story-card">' +
        '<div class="story-card-cover-wrap">' +
          '<img class="story-card-cover" src="' + esc(story.coverUrl) + '" alt="Ảnh bìa ' + esc(story.title) + '" loading="lazy">' +
          '<div class="story-card-top-badges">' +
            statusPill +
            '<span class="badge badge--sky">📖 ' + esc(pageLabel) + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="story-card-body">' +
          '<div class="story-card-meta-row">' +
            '<span class="badge badge--' + esc(cat.color) + '">' + esc(cat.icon + ' ' + cat.label) + '</span>' +
          '</div>' +
          '<h3 class="story-card-title">' + esc(story.title) + '</h3>' +
          '<p class="story-card-author">✍️ ' + esc(story.author) + '</p>' +
          '<p class="story-card-desc">' + esc(story.description) + '</p>' +
          '<div class="story-card-progress">' +
            '<div class="progress-row">' +
              '<span>🎯 Thử thách: ' + stats.completedCount + '/' + stats.totalCheckpoints + '</span>' +
              '<span>⭐ ' + stats.earnedStars + '/' + stats.maxStars + ' sao</span>' +
            '</div>' +
            '<div class="progress-bar-track">' +
              '<div class="progress-bar-fill" style="width:' + stats.percent + '%"></div>' +
            '</div>' +
          '</div>' +
          '<div class="story-card-actions">' +
            '<button type="button" class="btn btn-primary btn-sm" data-read-story="' + esc(story.id) + '">📖 Đọc &amp; Tương tác</button>' +
            arenaBtnHtml +
            customActionsHtml +
          '</div>' +
        '</div>' +
      '</article>'
    );
  }

  function render(container, state, handlers) {
    var esc = Helpers.escapeHtml;
    var stories = state.stories || [];
    var activeCat = state.activeCategory || 'all';
    var searchQuery = (state.searchQuery || '').trim();
    var normalizedQuery = searchQuery.toLowerCase();

    var totalStars = Progress.getGlobalStarCount(stories);
    var totalCheckpoints = stories.reduce(function (sum, s) {
      return sum + ((s.checkpoints && s.checkpoints.length) || 0);
    }, 0);

    var filteredStories = stories.filter(function (s) {
      var catMatch = activeCat === 'all' || s.category === activeCat;
      if (!catMatch) return false;
      if (!normalizedQuery) return true;
      var haystack = (s.title + ' ' + s.author + ' ' + s.description).toLowerCase();
      return haystack.indexOf(normalizedQuery) !== -1;
    });

    var tabsHtml = Helpers.CATEGORIES.map(function (cat) {
      var count = cat.id === 'all'
        ? stories.length
        : stories.filter(function (s) { return s.category === cat.id; }).length;
      var activeCls = activeCat === cat.id ? ' is-active' : '';
      return (
        '<button type="button" class="cat-pill' + activeCls + '" data-filter-cat="' + esc(cat.id) + '">' +
          '<span>' + esc(cat.icon) + '</span>' +
          '<span>' + esc(cat.label) + '</span>' +
          '<span class="cat-count">' + count + '</span>' +
        '</button>'
      );
    }).join('');

    var libraryBodyHtml = '';
    if (activeCat === 'all' && !normalizedQuery) {
      var realCats = Helpers.CATEGORIES.filter(function (c) { return c.id !== 'all'; });
      libraryBodyHtml = realCats.map(function (cat) {
        var catStories = filteredStories.filter(function (s) { return s.category === cat.id; });
        var inner = catStories.length
          ? '<div class="stories-grid">' + catStories.map(renderStoryCard).join('') + '</div>'
          : '<div class="empty-state-compact">' +
              '<span>' + esc(cat.icon) + ' Chưa có truyện trong mục <strong>' + esc(cat.label) + '</strong>. Hãy trở thành tác giả đầu tiên nhé!</span>' +
              '<button type="button" class="btn btn-secondary btn-sm" data-publish-for="' + esc(cat.id) + '">✨ + Đăng truyện mục này</button>' +
            '</div>';

        return (
          '<section class="category-group" aria-label="' + esc(cat.label) + '">' +
            '<div class="category-group-header">' +
              '<h2 class="category-group-title">' +
                '<span>' + esc(cat.icon) + '</span>' +
                '<span>' + esc(cat.label) + '</span>' +
                '<span class="badge badge--' + esc(cat.color) + '">' + catStories.length + ' truyện</span>' +
              '</h2>' +
            '</div>' +
            inner +
          '</section>'
        );
      }).join('');
    } else if (filteredStories.length > 0) {
      libraryBodyHtml =
        '<div class="stories-grid">' +
          filteredStories.map(renderStoryCard).join('') +
        '</div>';
    } else {
      var activeCatInfo = Helpers.getCategoryInfo(activeCat);
      libraryBodyHtml =
        '<div class="empty-state-card">' +
          Stickers.stickerMarkup('clover', 'anim-sway', 52) +
          '<h3>Chưa tìm thấy truyện phù hợp</h3>' +
          '<p style="color:var(--ink-muted);max-width:48ch;">' +
            (normalizedQuery
              ? 'Không có truyện nào khớp với từ khóa "' + esc(searchQuery) + '". Thử xóa bộ lọc tìm kiếm xem sao nhé!'
              : 'Mục "' + esc(activeCatInfo.label) + '" hiện đang trống. Bạn có thể tự tay đăng một bộ truyện tranh tương tác mới!') +
          '</p>' +
          '<div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;">' +
            (normalizedQuery ? '<button type="button" class="btn btn-secondary" data-clear-search>Xóa từ khóa tìm kiếm</button>' : '') +
            '<button type="button" class="btn btn-coral" data-publish-for="' + esc(activeCat === 'all' ? 'original' : activeCat) + '">✨ Đăng truyện mới vào mục này</button>' +
          '</div>' +
        '</div>';
    }

    container.innerHTML =
      '<div class="container">' +
        '<section class="hero-banner">' +
          Stickers.stickerMarkup('sunflower', 'corner-sticker corner-sticker--tl anim-sway', 50) +
          Stickers.stickerMarkup('sakura', 'corner-sticker corner-sticker--tr anim-float delay-1', 44) +
          Stickers.stickerMarkup('clover', 'corner-sticker corner-sticker--br anim-sway delay-2', 42) +
          '<div class="hero-grid">' +
            '<div>' +
              '<div class="hero-kicker">🌈 Không gian Digital Storytelling dành riêng cho học sinh THCS</div>' +
              '<h1 class="hero-title">Đọc truyện tranh hay, <span class="highlight">bật thử thách ngay!</span></h1>' +
              '<p class="hero-desc">Trải nghiệm đọc truyện chia đôi màn hình không cần cuộn, tham gia Đấu Trường Kỹ Năng, mở khóa huy hiệu và tự tay đăng truyện kèm hình ảnh câu hỏi riêng của bạn.</p>' +
              '<div class="hero-actions">' +
                '<button type="button" class="btn btn-primary" data-read-story="' + esc(stories[0] ? stories[0].id : '') + '">🚀 Đọc truyện mẫu ngay</button>' +
                '<button type="button" class="btn btn-sun" data-open-arena-all>🎮 Đấu trường kỹ năng</button>' +
                '<button type="button" class="btn btn-coral" data-go-publish>✨ Tự đăng truyện mới</button>' +
              '</div>' +
            '</div>' +
            '<div class="hero-stats-card">' +
              '<div class="hero-stat-item">' +
                '<span class="hero-stat-value">' + stories.length + '</span>' +
                '<span class="hero-stat-label">Bộ truyện trong thư viện</span>' +
              '</div>' +
              '<div class="hero-stat-item">' +
                '<span class="hero-stat-value">' + totalCheckpoints + '</span>' +
                '<span class="hero-stat-label">Điểm chạm tương tác</span>' +
              '</div>' +
              '<div class="hero-stat-item">' +
                '<span class="hero-stat-value">⭐ ' + totalStars + '</span>' +
                '<span class="hero-stat-label">Ngôi sao đã chinh phục</span>' +
              '</div>' +
              '<div class="hero-stat-item">' +
                '<span class="hero-stat-value">111</span>' +
                '<span class="hero-stat-label">Tổng đài Bảo vệ Trẻ em</span>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</section>' +

        '<section class="library-controls" aria-label="Bộ lọc thư viện">' +
          '<div class="library-top-bar">' +
            '<h2 class="section-heading">📚 Thư viện truyện tương tác</h2>' +
            '<div class="search-box">' +
              '<span class="search-icon" aria-hidden="true">🔍</span>' +
              '<input type="search" id="library-search-input" placeholder="Tìm tên truyện, tác giả..." value="' + esc(searchQuery) + '" aria-label="Tìm kiếm truyện">' +
            '</div>' +
          '</div>' +
          '<div class="category-tabs" role="tablist" aria-label="Danh mục thể loại">' +
            tabsHtml +
          '</div>' +
        '</section>' +

        libraryBodyHtml +
      '</div>';

    container.querySelectorAll('[data-filter-cat]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        handlers.onSelectCategory(btn.getAttribute('data-filter-cat'));
      });
    });

    var searchInput = container.querySelector('#library-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', function () {
        handlers.onSearchChange(searchInput.value);
      });
    }

    var clearSearchBtn = container.querySelector('[data-clear-search]');
    if (clearSearchBtn) {
      clearSearchBtn.addEventListener('click', function () {
        handlers.onSearchChange('');
      });
    }

    container.querySelectorAll('[data-read-story]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-read-story');
        if (id) handlers.onOpenStory(id);
      });
    });

    container.querySelectorAll('[data-arena-story]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        handlers.onOpenArena(btn.getAttribute('data-arena-story'));
      });
    });

    var arenaAllBtn = container.querySelector('[data-open-arena-all]');
    if (arenaAllBtn) {
      arenaAllBtn.addEventListener('click', function () {
        handlers.onOpenArena(null);
      });
    }

    container.querySelectorAll('[data-edit-story]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        handlers.onEditStory(btn.getAttribute('data-edit-story'));
      });
    });

    container.querySelectorAll('[data-delete-story]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        handlers.onDeleteStory(btn.getAttribute('data-delete-story'));
      });
    });

    var goPublishBtn = container.querySelector('[data-go-publish]');
    if (goPublishBtn) {
      goPublishBtn.addEventListener('click', function () {
        handlers.onGoPublish();
      });
    }

    container.querySelectorAll('[data-publish-for]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        handlers.onGoPublish(btn.getAttribute('data-publish-for'));
      });
    });
  }

  StoryApp.LibraryView = {
    render: render
  };
})(window);
