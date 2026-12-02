(function (global) {
  'use strict';

  var StoryApp = (global.StoryApp = global.StoryApp || {});
  var Helpers = StoryApp.Helpers;
  var Stickers = StoryApp.Stickers;
  var Audio = StoryApp.Audio;
  var Progress = StoryApp.Progress;
  var Extras = StoryApp.Extras;

  var LETTERS = ['A', 'B', 'C', 'D'];

  function renderDecodePanel(checkpoint, isUnlocked, options) {
    var exp = checkpoint.explanation || {};
    var esc = Helpers.escapeHtml;
    var opts = options || {};

    if (!isUnlocked) {
      return (
        '<div class="decode-panel is-locked">' +
          '🔒 <strong>Góc Giải Mã &amp; Bài Học Kỹ Năng</strong> sẽ tự động mở khóa ngay sau khi bạn hoàn thành thử thách phía trên!' +
        '</div>'
      );
    }

    var blocks = '';
    if (exp.whyCorrect) {
      blocks +=
        '<div class="decode-block">' +
          '<strong>💡 Vì sao đáp án này đúng?</strong>' +
          '<p>' + esc(exp.whyCorrect) + '</p>' +
        '</div>';
    }
    if (exp.skillTip) {
      blocks +=
        '<div class="decode-block">' +
          '<strong>🛡️ Phân tích kỹ năng thực tế</strong>' +
          '<p>' + esc(exp.skillTip) + '</p>' +
        '</div>';
    }
    if (exp.takeaway) {
      blocks +=
        '<div class="decode-block">' +
          '<strong>🌟 Thông điệp bỏ túi</strong>' +
          '<p>' + esc(exp.takeaway) + '</p>' +
        '</div>';
    }
    if (!blocks && exp.text) {
      blocks =
        '<div class="decode-block">' +
          '<strong>💡 Giải thích &amp; Thông điệp</strong>' +
          '<p>' + esc(exp.text) + '</p>' +
        '</div>';
    }

    var nextBtnHtml = opts.hasNextPage && typeof opts.onNextPage === 'function'
      ? '<div class="decode-next-row"><button type="button" class="btn btn-primary btn-sm" data-action="quiz-next-page">Sang trang tiếp theo →</button></div>'
      : '';

    return (
      '<div class="decode-panel" tabindex="-1">' +
        '<div class="decode-title">' +
          '<span>🔓</span>' +
          '<span>' + esc(exp.decodeTitle || 'Góc Giải Mã & Bài Học Kỹ Năng') + '</span>' +
        '</div>' +
        '<div class="decode-blocks">' + blocks + '</div>' +
        nextBtnHtml +
      '</div>'
    );
  }

  function resolveSequenceThumbUrl(story, seqItem) {
    if (seqItem && seqItem.imageUrl) {
      return seqItem.imageUrl;
    }
    var pIdx = seqItem ? seqItem.pageIndex : 0;
    for (var i = 0; i < story.pages.length; i += 1) {
      if (story.pages[i].index === pIdx) {
        return story.pages[i].url;
      }
    }
    return story.pages[pIdx] ? story.pages[pIdx].url : story.coverUrl;
  }

  function createQuizElement(story, checkpoint, cpIndex, totalCheckpoints, onProgressChange, options) {
    var esc = Helpers.escapeHtml;
    var opts = options || {};
    var card = document.createElement('section');
    card.className = 'quiz-card';
    card.setAttribute('aria-label', 'Thử thách tương tác ' + (cpIndex + 1));

    var progress = Progress.getStoryProgress(story.id);
    var savedState = progress.completedCheckpoints[checkpoint.id] || null;
    var isPassed = Boolean(savedState && savedState.passed);
    var isUnlocked = Boolean(savedState && savedState.unlocked);
    var localReplayMode = false;

    var lastMcqWrongIndex = null;

    var correctItems = checkpoint.items || [];
    var currentOrder = [];
    var checkedResults = null;
    var dragSrcIdx = null;

    if (checkpoint.type === 'sequence') {
      if (isPassed) {
        currentOrder = correctItems.slice();
        checkedResults = correctItems.map(function () { return true; });
      } else {
        currentOrder = Helpers.shuffleNotEqual(correctItems);
      }
    }

    function moveItem(fromIdx, toIdx) {
      if (fromIdx === toIdx || fromIdx < 0 || toIdx < 0 || fromIdx >= currentOrder.length || toIdx >= currentOrder.length) {
        return;
      }
      var item = currentOrder.splice(fromIdx, 1)[0];
      currentOrder.splice(toIdx, 0, item);
      checkedResults = null;
      render();
    }

    function scrollToDecode() {
      var decodeEl = card.querySelector('.decode-panel');
      if (decodeEl && typeof decodeEl.scrollIntoView === 'function') {
        decodeEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }

    function render() {
      progress = Progress.getStoryProgress(story.id);
      savedState = progress.completedCheckpoints[checkpoint.id] || null;
      var recordPassed = Boolean(savedState && savedState.passed);
      isPassed = recordPassed && !localReplayMode;
      isUnlocked = Boolean(savedState && savedState.unlocked);

      if (isPassed) {
        card.classList.add('is-completed');
      } else {
        card.classList.remove('is-completed');
      }

      var statusBadge = recordPassed
        ? '<span class="badge badge--mint">✅ Đã hoàn thành (' + (savedState.stars || 3) + '⭐)</span>'
        : '<span class="badge badge--sun">🎯 Thử thách ' + (cpIndex + 1) + '/' + totalCheckpoints + '</span>';

      var promptImgHtml = '';
      if (checkpoint.imageUrl) {
        promptImgHtml =
          '<div class="quiz-prompt-image-wrap" data-zoom-src="' + esc(checkpoint.imageUrl) + '" data-zoom-title="Hình minh họa thử thách">' +
            '<img src="' + esc(checkpoint.imageUrl) + '" alt="Hình minh họa câu hỏi" loading="lazy">' +
          '</div>';
      }

      var headerHtml =
        Stickers.stickerMarkup('daisy', 'corner-sticker corner-sticker--tr anim-sway', 36) +
        '<div class="quiz-header">' +
          '<div class="quiz-title-group">' +
            statusBadge +
            '<span class="badge badge--sky">' + esc(checkpoint.badge || (checkpoint.type === 'sequence' ? 'Sắp xếp hình ảnh' : 'Trắc nghiệm ABCD')) + '</span>' +
          '</div>' +
        '</div>' +
        '<p class="quiz-question">' + esc(checkpoint.question) + '</p>' +
        promptImgHtml;

      var bodyHtml = '';
      var feedbackHtml = '';

      if (checkpoint.type === 'mcq') {
        bodyHtml += '<div class="mcq-grid">';
        var mcqOptions = checkpoint.options || [];
        for (var i = 0; i < mcqOptions.length; i += 1) {
          var cls = 'mcq-option';
          if (isPassed && i === checkpoint.correctIndex) {
            cls += ' is-correct';
          } else if (lastMcqWrongIndex === i) {
            cls += ' is-wrong';
          }
          bodyHtml +=
            '<button type="button" class="' + cls + '" data-mcq-idx="' + i + '"' + (isPassed ? ' disabled' : '') + '>' +
              '<span class="mcq-letter">' + LETTERS[i] + '</span>' +
              '<span class="mcq-text">' + esc(mcqOptions[i]) + '</span>' +
            '</button>';
        }
        bodyHtml += '</div>';

        if (isPassed) {
          feedbackHtml =
            '<div class="quiz-feedback quiz-feedback--success">' +
              '<span>🎉 Chính xác! Góc Giải Mã đã mở khóa bên dưới.</span>' +
              '<button type="button" class="btn btn-sm btn-mint" data-action="scroll-decode">Xem Giải Mã ↓</button>' +
            '</div>';
        } else if (lastMcqWrongIndex !== null) {
          feedbackHtml =
            '<div class="quiz-feedback quiz-feedback--error">' +
              '<span>💡 Đáp án ' + LETTERS[lastMcqWrongIndex] + ' chưa chính xác lắm! Hãy quan sát lại trang truyện bên cạnh và chọn lại nhé.</span>' +
            '</div>';
        }
      } else if (checkpoint.type === 'sequence') {
        bodyHtml +=
          '<div class="sequence-instructions">' +
            '🖐️ Kéo-thả thẻ, bấm <strong>↑ / ↓</strong>, hoặc chọn số thứ tự <strong>1–' + currentOrder.length + '</strong> rồi bấm <strong>Kiểm tra thứ tự</strong>.' +
          '</div>' +
          '<div class="sequence-grid">';

        for (var k = 0; k < currentOrder.length; k += 1) {
          var seqItem = currentOrder[k];
          var slotCls = 'seq-item';
          var slotStatusText = '';
          if (checkedResults) {
            if (checkedResults[k]) {
              slotCls += ' is-slot-correct';
              slotStatusText = ' ✓';
            } else {
              slotCls += ' is-slot-wrong';
              slotStatusText = ' ✕';
            }
          }

          var rankOptions = '';
          for (var r = 0; r < currentOrder.length; r += 1) {
            rankOptions += '<option value="' + r + '"' + (r === k ? ' selected' : '') + '>' + (r + 1) + '</option>';
          }

          var thumbUrl = resolveSequenceThumbUrl(story, seqItem);
          var captionText = seqItem.caption || ('Hình ' + (k + 1));

          bodyHtml +=
            '<div class="' + slotCls + '" draggable="' + (!isPassed ? 'true' : 'false') + '" data-seq-idx="' + k + '">' +
              '<div class="seq-item-top">' +
                '<span class="seq-order-badge">Bước ' + (k + 1) + slotStatusText + '</span>' +
                '<div class="seq-controls">' +
                  '<select class="seq-rank-select" aria-label="Chọn vị trí thứ tự" data-seq-select="' + k + '"' + (isPassed ? ' disabled' : '') + '>' +
                    rankOptions +
                  '</select>' +
                  '<button type="button" class="seq-move-btn" data-seq-up="' + k + '" title="Đưa lên trước"' + (isPassed || k === 0 ? ' disabled' : '') + '>↑</button>' +
                  '<button type="button" class="seq-move-btn" data-seq-down="' + k + '" title="Đưa xuống sau"' + (isPassed || k === currentOrder.length - 1 ? ' disabled' : '') + '>↓</button>' +
                '</div>' +
              '</div>' +
              '<div class="seq-thumb-wrap">' +
                '<img src="' + esc(thumbUrl) + '" alt="' + esc(captionText) + '" loading="lazy">' +
                '<button type="button" class="seq-zoom-btn" data-zoom-src="' + esc(thumbUrl) + '" data-zoom-title="' + esc(captionText) + '" title="Phóng to hình này">🔍</button>' +
              '</div>' +
              '<div class="seq-caption">' + esc(captionText) + '</div>' +
            '</div>';
        }
        bodyHtml += '</div>';

        bodyHtml +=
          '<div class="quiz-footer-actions">' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
              (!isPassed
                ? '<button type="button" class="btn btn-primary btn-sm" data-action="check-sequence">✅ Kiểm tra thứ tự</button>' +
                  '<button type="button" class="btn btn-secondary btn-sm" data-action="shuffle-sequence">🔀 Xáo trộn lại</button>'
                : '<button type="button" class="btn btn-secondary btn-sm" data-action="retry-sequence">🔄 Xáo trộn &amp; Chơi lại</button>') +
            '</div>' +
          '</div>';

        if (isPassed) {
          feedbackHtml =
            '<div class="quiz-feedback quiz-feedback--success">' +
              '<span>🎉 Tuyệt vời! Thứ tự hoàn toàn chính xác!</span>' +
              '<button type="button" class="btn btn-sm btn-mint" data-action="scroll-decode">Xem Giải Mã ↓</button>' +
            '</div>';
        } else if (checkedResults) {
          var correctCount = checkedResults.filter(Boolean).length;
          feedbackHtml =
            '<div class="quiz-feedback quiz-feedback--error">' +
              '<span>🔎 Đúng ' + correctCount + '/' + currentOrder.length + ' vị trí (viền xanh đã đúng chỗ). Chỉnh lại thẻ viền đỏ hoặc xem Góc Giải Mã bên dưới nhé!</span>' +
              '<button type="button" class="btn btn-sm btn-secondary" data-action="scroll-decode">Xem gợi ý ↓</button>' +
            '</div>';
        }
      }

      card.innerHTML =
        headerHtml +
        bodyHtml +
        feedbackHtml +
        renderDecodePanel(checkpoint, isUnlocked, opts);

      bindEvents();
    }

    function bindEvents() {
      card.querySelectorAll('[data-zoom-src]').forEach(function (el) {
        el.addEventListener('click', function (e) {
          e.stopPropagation();
          var src = el.getAttribute('data-zoom-src');
          var title = el.getAttribute('data-zoom-title') || 'Chi tiết hình ảnh';
          if (typeof opts.onOpenLightbox === 'function') {
            opts.onOpenLightbox(src, title);
          } else if (StoryApp.App && typeof StoryApp.App.openLightbox === 'function') {
            StoryApp.App.openLightbox(src, title);
          }
        });
      });

      var mcqBtns = card.querySelectorAll('[data-mcq-idx]');
      mcqBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (isPassed) return;
          var idx = parseInt(btn.getAttribute('data-mcq-idx'), 10);
          var isCorrect = idx === checkpoint.correctIndex;
          var wasPassedBefore = Boolean(savedState && savedState.passed);

          if (isCorrect) {
            lastMcqWrongIndex = null;
            localReplayMode = false;
            Audio.playCorrect();
            setTimeout(function () { Audio.playUnlock(); }, 220);
            if (!wasPassedBefore && Extras) Extras.launchConfetti();
          } else {
            lastMcqWrongIndex = idx;
            Audio.playWrong();
          }

          Progress.recordCheckpointResult(story.id, checkpoint.id, isCorrect);
          render();
          if (typeof onProgressChange === 'function') {
            onProgressChange(isCorrect);
          }
        });
      });

      var seqSelects = card.querySelectorAll('[data-seq-select]');
      seqSelects.forEach(function (sel) {
        sel.addEventListener('change', function () {
          var fromIdx = parseInt(sel.getAttribute('data-seq-select'), 10);
          var toIdx = parseInt(sel.value, 10);
          moveItem(fromIdx, toIdx);
        });
      });

      card.querySelectorAll('[data-seq-up]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var idx = parseInt(btn.getAttribute('data-seq-up'), 10);
          moveItem(idx, idx - 1);
        });
      });

      card.querySelectorAll('[data-seq-down]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var idx = parseInt(btn.getAttribute('data-seq-down'), 10);
          moveItem(idx, idx + 1);
        });
      });

      var seqCards = card.querySelectorAll('.seq-item[draggable="true"]');
      seqCards.forEach(function (el) {
        el.addEventListener('dragstart', function (e) {
          dragSrcIdx = parseInt(el.getAttribute('data-seq-idx'), 10);
          el.classList.add('is-dragging');
          if (e.dataTransfer) {
            e.dataTransfer.effectAllowed = 'move';
            e.dataTransfer.setData('text/plain', String(dragSrcIdx));
          }
        });

        el.addEventListener('dragend', function () {
          el.classList.remove('is-dragging');
          dragSrcIdx = null;
        });

        el.addEventListener('dragover', function (e) {
          e.preventDefault();
          el.classList.add('is-drop-target');
        });

        el.addEventListener('dragleave', function () {
          el.classList.remove('is-drop-target');
        });

        el.addEventListener('drop', function (e) {
          e.preventDefault();
          el.classList.remove('is-drop-target');
          var targetIdx = parseInt(el.getAttribute('data-seq-idx'), 10);
          if (dragSrcIdx !== null && dragSrcIdx !== targetIdx) {
            moveItem(dragSrcIdx, targetIdx);
          }
        });
      });

      var checkSeqBtn = card.querySelector('[data-action="check-sequence"]');
      if (checkSeqBtn) {
        checkSeqBtn.addEventListener('click', function () {
          checkedResults = currentOrder.map(function (item, idx) {
            return correctItems[idx] && item.id === correctItems[idx].id;
          });
          var allRight = checkedResults.every(Boolean);
          var wasPassedBefore = Boolean(savedState && savedState.passed);

          if (allRight) {
            localReplayMode = false;
            Audio.playCorrect();
            setTimeout(function () { Audio.playUnlock(); }, 220);
            if (!wasPassedBefore && Extras) Extras.launchConfetti();
          } else {
            Audio.playWrong();
          }

          Progress.recordCheckpointResult(story.id, checkpoint.id, allRight);
          render();
          if (typeof onProgressChange === 'function') {
            onProgressChange(allRight);
          }
        });
      }

      var shuffleBtn = card.querySelector('[data-action="shuffle-sequence"]');
      if (shuffleBtn) {
        shuffleBtn.addEventListener('click', function () {
          currentOrder = Helpers.shuffleNotEqual(correctItems);
          checkedResults = null;
          render();
        });
      }

      var retryBtn = card.querySelector('[data-action="retry-sequence"]');
      if (retryBtn) {
        retryBtn.addEventListener('click', function () {
          localReplayMode = true;
          currentOrder = Helpers.shuffleNotEqual(correctItems);
          checkedResults = null;
          render();
        });
      }

      var scrollDecodeBtn = card.querySelector('[data-action="scroll-decode"]');
      if (scrollDecodeBtn) {
        scrollDecodeBtn.addEventListener('click', scrollToDecode);
      }

      var nextPageBtn = card.querySelector('[data-action="quiz-next-page"]');
      if (nextPageBtn && typeof opts.onNextPage === 'function') {
        nextPageBtn.addEventListener('click', opts.onNextPage);
      }
    }

    render();
    return card;
  }

  StoryApp.QuizWidget = {
    createQuizElement: createQuizElement,
    resolveSequenceThumbUrl: resolveSequenceThumbUrl
  };
})(window);
