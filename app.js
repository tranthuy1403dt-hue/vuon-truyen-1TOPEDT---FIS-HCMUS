(function (global) {
  'use strict';

  var StoryApp = (global.StoryApp = global.StoryApp || {});
  var Helpers = StoryApp.Helpers;
  var Stickers = StoryApp.Stickers;
  var DefaultStory = StoryApp.DefaultStory;
  var DB = StoryApp.DB;
  var Progress = StoryApp.Progress;
  var Extras = StoryApp.Extras;
  var LibraryView = StoryApp.LibraryView;
  var ReaderView = StoryApp.ReaderView;
  var PublishView = StoryApp.PublishView;
  var ArenaView = StoryApp.ArenaView;

  var state = {
    view: 'library', // 'library' | 'reader' | 'publish' | 'arena'
    activeCategory: 'all',
    searchQuery: '',
    stories: [DefaultStory],
    currentStoryId: null,
    arenaStoryId: null,
    preselectedPublishCategory: 'original',
    editRawData: null
  };

  var lightboxScale = 1;

  function getStoryById(id) {
    for (var i = 0; i < state.stories.length; i += 1) {
      if (state.stories[i].id === id) return state.stories[i];
    }
    return null;
  }

  function updateGlobalStarHeader() {
    var countEl = document.getElementById('global-star-count');
    if (countEl) {
      countEl.textContent = String(Progress.getGlobalStarCount(state.stories));
    }
  }

  function updateHeaderNavActive() {
    var libBtn = document.getElementById('nav-library-btn');
    var pubBtn = document.getElementById('nav-publish-btn');
    if (libBtn) libBtn.classList.toggle('is-active', state.view === 'library' || state.view === 'reader' || state.view === 'arena');
    if (pubBtn) pubBtn.classList.toggle('is-active', state.view === 'publish');
  }

  async function reloadStories() {
    try {
      var customStories = await DB.getAllCustomStories();
      state.stories = [DefaultStory].concat(customStories);
    } catch (err) {
      state.stories = [DefaultStory];
      Helpers.showToast('Không thể đọc truyện tự đăng từ IndexedDB.', 'error');
    }
    updateGlobalStarHeader();
  }

  function openLightbox(src, title) {
    var dialog = document.getElementById('lightbox-dialog');
    var img = document.getElementById('lightbox-img');
    var titleEl = document.getElementById('lightbox-title');
    var zoomLabel = document.getElementById('lightbox-zoom-label');
    if (!dialog || !img) return;

    lightboxScale = 1;
    img.src = src || '';
    img.alt = title || '';
    img.style.transform = 'scale(1)';
    if (titleEl) titleEl.textContent = title || 'Xem chi tiết trang truyện';
    if (zoomLabel) zoomLabel.textContent = '100%';
    if (typeof dialog.showModal === 'function') dialog.showModal();
  }

  function openAchievementsModal() {
    var dialog = document.getElementById('achievements-dialog');
    var mount = document.getElementById('achievements-list-mount');
    if (!dialog || !mount) return;

    var esc = Helpers.escapeHtml;
    var list = Extras.getAchievements(state.stories);
    mount.innerHTML = list.map(function (a) {
      return (
        '<div class="achievement-tile' + (a.unlocked ? ' is-unlocked' : '') + '">' +
          '<div class="achievement-icon">' + esc(a.icon) + '</div>' +
          '<h3 style="font-size:1rem;">' + esc(a.title) + '</h3>' +
          '<p style="font-size:0.84rem;color:var(--ink-muted);">' + esc(a.desc) + '</p>' +
          '<span class="badge ' + (a.unlocked ? 'badge--mint' : 'badge--sky') + '" style="margin-top:auto;width:fit-content;">' +
            (a.unlocked ? '✅ ' : '🔒 ') + esc(a.progressText) +
          '</span>' +
        '</div>'
      );
    }).join('');

    if (typeof dialog.showModal === 'function') dialog.showModal();
  }

  function renderCurrentView() {
    var root = document.getElementById('app-root');
    if (!root) return;

    ReaderView.cleanup();
    ArenaView.cleanup();
    if (state.view !== 'publish') {
      PublishView.cleanup();
    }

    updateHeaderNavActive();
    updateGlobalStarHeader();

    if (state.view === 'reader') {
      var story = getStoryById(state.currentStoryId);
      if (!story) {
        state.view = 'library';
        renderCurrentView();
        return;
      }
      ReaderView.render(root, story, {
        onBack: function () {
          state.view = 'library';
          renderCurrentView();
          global.scrollTo({ top: 0, behavior: 'smooth' });
        },
        onStatsChanged: updateGlobalStarHeader,
        onOpenLightbox: openLightbox,
        onOpenArena: function (storyId) {
          state.arenaStoryId = storyId;
          state.view = 'arena';
          renderCurrentView();
          global.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
      return;
    }

    if (state.view === 'arena') {
      ArenaView.render(root, state.stories, state.arenaStoryId, {
        onBack: function () {
          state.view = 'library';
          renderCurrentView();
          global.scrollTo({ top: 0, behavior: 'smooth' });
        },
        onOpenLightbox: openLightbox
      });
      return;
    }

    if (state.view === 'publish') {
      PublishView.render(root, state.preselectedPublishCategory, {
        onCancel: function () {
          state.editRawData = null;
          state.view = 'library';
          renderCurrentView();
          global.scrollTo({ top: 0, behavior: 'smooth' });
        },
        onPublished: async function (newStory) {
          state.editRawData = null;
          await reloadStories();
          state.activeCategory = newStory.category || 'all';
          state.view = 'library';
          renderCurrentView();
          global.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }, state.editRawData);
      return;
    }

    LibraryView.render(root, state, {
      onSelectCategory: function (catId) {
        state.activeCategory = catId;
        renderCurrentView();
      },
      onSearchChange: function (q) {
        state.searchQuery = q;
        renderCurrentView();
        var inp = document.getElementById('library-search-input');
        if (inp) {
          inp.focus();
          var len = inp.value.length;
          inp.setSelectionRange(len, len);
        }
      },
      onOpenStory: function (storyId) {
        state.currentStoryId = storyId;
        state.view = 'reader';
        renderCurrentView();
        global.scrollTo({ top: 0, behavior: 'smooth' });
      },
      onOpenArena: function (storyId) {
        state.arenaStoryId = storyId || null;
        state.view = 'arena';
        renderCurrentView();
        global.scrollTo({ top: 0, behavior: 'smooth' });
      },
      onGoPublish: function (catId) {
        state.editRawData = null;
        state.preselectedPublishCategory = catId || 'original';
        state.view = 'publish';
        renderCurrentView();
        global.scrollTo({ top: 0, behavior: 'smooth' });
      },
      onEditStory: async function (storyId) {
        try {
          var raw = await DB.getRawCustomStoryForEdit(storyId);
          if (!raw) {
            Helpers.showToast('Không tìm thấy dữ liệu truyện để sửa.', 'error');
            return;
          }
          state.editRawData = raw;
          state.view = 'publish';
          renderCurrentView();
          global.scrollTo({ top: 0, behavior: 'smooth' });
        } catch (err) {
          Helpers.showToast('Không thể tải dữ liệu truyện để chỉnh sửa.', 'error');
        }
      },
      onDeleteStory: async function (storyId) {
        var target = getStoryById(storyId);
        if (!target || !target.isCustom) return;
        var ok = await Helpers.confirmDialog({
          title: 'Xóa truyện tự đăng',
          message: 'Bạn có chắc muốn xóa truyện "' + target.title + '" khỏi trình duyệt không? Hành động này không thể hoàn tác.',
          confirmText: 'Xóa truyện',
          danger: true
        });
        if (!ok) return;
        try {
          await DB.deleteCustomStory(storyId);
          Progress.resetStoryProgress(storyId);
          await reloadStories();
          renderCurrentView();
          Helpers.showToast('Đã xóa truyện "' + target.title + '".', 'info');
        } catch (err) {
          Helpers.showToast('Không thể xóa truyện.', 'error');
        }
      }
    });
  }

  function setupNavigationAndModals() {
    var brandBtn = document.getElementById('nav-brand-btn');
    var libBtn = document.getElementById('nav-library-btn');
    var pubBtn = document.getElementById('nav-publish-btn');
    var achBtn = document.getElementById('nav-achievements-btn');
    var safetyBtn = document.getElementById('nav-safety-btn');
    var backupBtn = document.getElementById('nav-backup-btn');
    var themeBtn = document.getElementById('nav-theme-btn');

    var backupDialog = document.getElementById('backup-dialog');
    var backupClose = document.getElementById('backup-dialog-close');
    var backupDone = document.getElementById('backup-dialog-done');
    var exportBtn = document.getElementById('btn-export-json');
    var importInput = document.getElementById('input-import-json');

    var achDialog = document.getElementById('achievements-dialog');
    var achClose = document.getElementById('achievements-dialog-close');
    var achDone = document.getElementById('achievements-dialog-done');
    var resetAllDemoBtn = document.getElementById('btn-reset-all-demo');

    var safetyDialog = document.getElementById('safety-dialog');
    var safetyClose = document.getElementById('safety-dialog-close');
    var safetyDone = document.getElementById('safety-dialog-done');

    var lbDialog = document.getElementById('lightbox-dialog');
    var lbImg = document.getElementById('lightbox-img');
    var lbLabel = document.getElementById('lightbox-zoom-label');
    var lbIn = document.getElementById('lightbox-zoom-in');
    var lbOut = document.getElementById('lightbox-zoom-out');
    var lbReset = document.getElementById('lightbox-zoom-reset');
    var lbClose = document.getElementById('lightbox-close');

    function applyLightboxScale() {
      if (lbImg) lbImg.style.transform = 'scale(' + lightboxScale.toFixed(2) + ')';
      if (lbLabel) lbLabel.textContent = Math.round(lightboxScale * 100) + '%';
    }

    function goLibrary() {
      state.editRawData = null;
      state.view = 'library';
      renderCurrentView();
      global.scrollTo({ top: 0, behavior: 'smooth' });
    }

    if (brandBtn) brandBtn.addEventListener('click', goLibrary);
    if (libBtn) libBtn.addEventListener('click', goLibrary);
    if (pubBtn) {
      pubBtn.addEventListener('click', function () {
        state.editRawData = null;
        state.preselectedPublishCategory = state.activeCategory !== 'all' ? state.activeCategory : 'original';
        state.view = 'publish';
        renderCurrentView();
        global.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    if (themeBtn) {
      themeBtn.addEventListener('click', function () {
        var next = Extras.toggleTheme();
        Helpers.showToast(next === 'night' ? '🌙 Đã bật chế độ Ban đêm dịu mắt' : '☀️ Đã bật chế độ Ban ngày tươi sáng', 'info');
      });
    }

    if (achBtn) achBtn.addEventListener('click', openAchievementsModal);
    if (achClose && achDialog) achClose.addEventListener('click', function () { achDialog.close(); });
    if (achDone && achDialog) achDone.addEventListener('click', function () { achDialog.close(); });

    if (resetAllDemoBtn) {
      resetAllDemoBtn.addEventListener('click', async function () {
        if (achDialog && achDialog.open) achDialog.close();
        var ok = await Helpers.confirmDialog({
          title: 'Reset toàn bộ điểm & đáp án',
          message: 'Thao tác này sẽ đưa toàn bộ đáp án câu hỏi, điểm sao, huy hiệu và đánh dấu trang về 0 để Ban Giám Khảo chấm điểm từ đầu (các truyện tự đăng vẫn được giữ nguyên). Bạn đồng ý chứ?',
          confirmText: '🔄 Reset về 0',
          danger: true
        });
        if (!ok) return;
        Progress.resetAllProgress();
        Extras.resetAllActivity();
        updateGlobalStarHeader();
        renderCurrentView();
        Helpers.showToast('🔄 Đã đưa toàn bộ điểm sao, đáp án & huy hiệu về 0!', 'success');
      });
    }

    if (safetyBtn && safetyDialog) safetyBtn.addEventListener('click', function () { safetyDialog.showModal(); });
    if (safetyClose && safetyDialog) safetyClose.addEventListener('click', function () { safetyDialog.close(); });
    if (safetyDone && safetyDialog) safetyDone.addEventListener('click', function () { safetyDialog.close(); });

    if (lbIn) lbIn.addEventListener('click', function () { lightboxScale = Math.min(2.6, lightboxScale + 0.25); applyLightboxScale(); });
    if (lbOut) lbOut.addEventListener('click', function () { lightboxScale = Math.max(0.6, lightboxScale - 0.25); applyLightboxScale(); });
    if (lbReset) lbReset.addEventListener('click', function () { lightboxScale = 1; applyLightboxScale(); });
    if (lbClose && lbDialog) lbClose.addEventListener('click', function () { lbDialog.close(); });

    if (backupBtn && backupDialog) {
      backupBtn.addEventListener('click', function () {
        if (typeof backupDialog.showModal === 'function') backupDialog.showModal();
      });
    }
    if (backupClose && backupDialog) backupClose.addEventListener('click', function () { backupDialog.close(); });
    if (backupDone && backupDialog) backupDone.addEventListener('click', function () { backupDialog.close(); });

    if (exportBtn) {
      exportBtn.addEventListener('click', async function () {
        try {
          var res = await DB.exportAllCustomStoriesAsJson();
          if (res.empty) {
            Helpers.showToast('Bạn chưa có truyện tự đăng nào để xuất sao lưu!', 'info');
          } else {
            Helpers.showToast('Đã xuất thành công ' + res.count + ' truyện tự đăng!', 'success');
          }
        } catch (err) {
          Helpers.showToast('Lỗi khi xuất file sao lưu JSON.', 'error');
        }
      });
    }

    if (importInput) {
      importInput.addEventListener('change', async function (e) {
        var file = e.target.files && e.target.files[0];
        if (!file) return;
        try {
          var count = await DB.importCustomStoriesFromJson(file);
          await reloadStories();
          if (backupDialog && backupDialog.open) backupDialog.close();
          state.view = 'library';
          renderCurrentView();
          Helpers.showToast('Đã nhập thành công ' + count + ' truyện từ file sao lưu!', 'success');
        } catch (err) {
          Helpers.showToast('Lỗi nhập file JSON: ' + (err && err.message ? err.message : 'File không hợp lệ'), 'error');
        } finally {
          importInput.value = '';
        }
      });
    }
  }

  async function bootstrap() {
    Extras.applyTheme(Extras.getTheme());
    Stickers.renderBackgroundStickers(document.getElementById('bg-sticker-layer'));
    setupNavigationAndModals();
    await DB.init();
    await reloadStories();
    renderCurrentView();
  }

  StoryApp.App = {
    openLightbox: openLightbox
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }
})(window);
